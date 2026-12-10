
import fs from 'node:fs';
import {
  before,
  after,
  beforeEach,
  test
} from 'node:test';
import assert from 'node:assert/strict';

import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds
} from '@firebase/rules-unit-testing';

import {
  collection,
  doc,
  getDocs,
  query,
  where,
  setDoc,
  updateDoc,
  getDoc,
  deleteDoc,
  writeBatch,
  Timestamp,
  runTransaction
} from 'firebase/firestore';

const PROJECT_ID = 'demo-no-project';

const PDV_A = 'PDV_A';
const PDV_B = 'PDV_B';

const RULES = fs.readFileSync('firestore/firestore.rules', 'utf8');

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: RULES
    }
  });
});

after(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    // PDV: ambos existen y están activos al iniciar cada prueba.
    await setDoc(doc(db, `pdvs/${PDV_A}`), { name: 'PDV A', active: true });
    await setDoc(doc(db, `pdvs/${PDV_B}`), { name: 'PDV B', active: true });

    // Perfiles
    await setDoc(doc(db, 'profiles/principal'), {
      email: 'fernandezj745@gmail.com',
      role: 'principal_admin',
      pdvIds: []
    });

    await setDoc(doc(db, 'profiles/secadmin'), {
      email: 'secadmin@example.com',
      role: 'pdv_admin',
      pdvIds: [PDV_A],
      primaryPdvId: PDV_A
    });

    await setDoc(doc(db, 'profiles/user'), {
      email: 'usuario@example.com',
      role: 'pdv_user',
      pdvIds: [PDV_A],
      primaryPdvId: PDV_A
    });

    // Ventas
    await setDoc(doc(db, 'sales/sale-a'), {
      pdvId: PDV_A,
      ownerUid: 'user',
      amount: 100000,
      amountNet: 100000,
      unitPriceNet: 100000,
      quantity: 1
    });

    await setDoc(doc(db, 'sales/sale-b'), {
      pdvId: PDV_B,
      ownerUid: 'other-user',
      amount: 200000
    });

    // Catálogo
    await setDoc(doc(db, 'catalog/ref-a'), {
      pdvId: PDV_A,
      category: 0,
      reference: 'REF-A',
      plu: '',
      ean: '',
      active: true,
      createdBy: 'secadmin@example.com'
    });

    await setDoc(doc(db, 'catalog/ref-b'), {
      pdvId: PDV_B,
      category: 0,
      reference: 'REF-B',
      plu: '',
      ean: '',
      active: true,
      createdBy: 'other@example.com'
    });

    await setDoc(doc(db, 'inventory/ref-a'), {
      pdvId: PDV_A, catalogId: 'ref-a', category: 0, reference: 'REF-A',
      plu: '', ean: '', quantity: 0
    });

    // Metas
    await setDoc(doc(db, 'settings/goals'), {
      pdvId: PDV_A,
      goals: {
        tv: 1000
      }
    });

    await setDoc(doc(db, `settings/goals_${PDV_B}`), {
      pdvId: PDV_B,
      goals: {
        tv: 2000
      }
    });

    // Reportes
    await setDoc(doc(db, 'daily_reports/report-a'), {
      pdvId: PDV_A,
      ownerUid: 'user',
      report: 'Reporte PDV A'
    });

    await setDoc(doc(db, 'daily_reports/report-b'), {
      pdvId: PDV_B,
      ownerUid: 'other-user',
      report: 'Reporte PDV B'
    });
  });
});

function principal() {
  return testEnv.authenticatedContext('principal', {
    email: 'fernandezj745@gmail.com',
    email_verified: true
  }).firestore();
}

function secondary() {
  return testEnv.authenticatedContext('secadmin', {
    email: 'secadmin@example.com',
    email_verified: true
  }).firestore();
}

function normalA() {
  return testEnv.authenticatedContext('user', {
    email: 'usuario@example.com',
    email_verified: true
  }).firestore();
}

test('principal admin can read sales across PDVs', async () => {
  const db = principal();

  await assertSucceeds(
    getDocs(collection(db, 'sales'))
  );
});

test('secondary admin reads only assigned PDV', async () => {
  const db = secondary();

  await assertSucceeds(
    getDocs(
      query(
        collection(db, 'sales'),
        where('pdvId', '==', PDV_A)
      )
    )
  );

  await assertFails(
    getDocs(
      query(
        collection(db, 'sales'),
        where('pdvId', '==', PDV_B)
      )
    )
  );
});

test('normal user reads only assigned PDV', async () => {
  const db = normalA();

  await assertSucceeds(
    getDocs(
      query(
        collection(db, 'sales'),
        where('pdvId', '==', PDV_A)
      )
    )
  );

  await assertFails(
    getDocs(
      query(
        collection(db, 'sales'),
        where('pdvId', '==', PDV_B)
      )
    )
  );
});


test('ambassador can update own sale but cannot update another ambassador sale', async () => {
  const db = normalA();
  await assertSucceeds(updateDoc(doc(db, 'sales/sale-a'), { amount: 125000, amountNet: 125000, unitPriceNet: 125000, quantity: 1, updatedBy: 'usuario@example.com' }));
  await assertFails(updateDoc(doc(db, 'sales/sale-b'), { amount: 250000 }));
});

test('ambassador can delete own sale but cannot delete another ambassador sale', async () => {
  const db = normalA();
  await assertSucceeds(deleteDoc(doc(db, 'sales/sale-a')));
  await assertFails(deleteDoc(doc(db, 'sales/sale-b')));
});

test('ambassador cannot change protected sale identity or attribution fields', async () => {
  const db = normalA();
  await assertFails(updateDoc(doc(db, 'sales/sale-a'), { ambassador: 'Otro embajador' }));
  await assertFails(updateDoc(doc(db, 'sales/sale-a'), { date: '2099-01-01' }));
  await assertFails(updateDoc(doc(db, 'sales/sale-a'), { pdvId: PDV_B }));
  await assertFails(updateDoc(doc(db, 'sales/sale-a'), { ownerUid: 'otro-usuario' }));
});

test('PDV administrator cannot edit or delete another ambassador sale', async () => {
  const db = secondary();
  await assertFails(updateDoc(doc(db, 'sales/sale-a'), { amount: 150000 }));
  await assertFails(deleteDoc(doc(db, 'sales/sale-a')));
});

test('users cannot edit their own profile name, role or PDV assignments', async () => {
  const db = normalA();
  await assertFails(updateDoc(doc(db, 'profiles/user'), { name: 'Nombre cambiado' }));
  await assertFails(updateDoc(doc(db, 'profiles/user'), { role: 'pdv_admin' }));
  await assertFails(updateDoc(doc(db, 'profiles/user'), { pdvIds: [PDV_A, PDV_B] }));
});

test('secondary admin can access multiple assigned PDVs but not an unassigned one', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await updateDoc(doc(db, 'profiles/secadmin'), { pdvIds: [PDV_A, PDV_B] });
  });
  const db = secondary();
  await assertSucceeds(getDoc(doc(db, 'sales/sale-a')));
  await assertSucceeds(getDoc(doc(db, 'sales/sale-b')));
  await assertSucceeds(getDocs(query(collection(db, 'sales'), where('pdvId', 'in', [PDV_A, PDV_B]))));
  await assertFails(getDocs(collection(db, 'sales')));
});

test('embajador puede comprobar IDs de venta y movimiento inexistentes sin leer otros PDV', async () => {
  const db = normalA();

  // El flujo transaccional consulta estos IDs antes de crear la venta.
  await assertSucceeds(getDoc(doc(db, 'sales/id-que-aun-no-existe')));
  await assertSucceeds(getDoc(doc(db, 'inventory_movements/movimiento-aun-no-existe')));

  // La excepción para documentos inexistentes no abre documentos ajenos.
  await assertFails(getDoc(doc(db, 'sales/sale-b')));
});

test('users cannot read another user profile', async () => {
  const db = normalA();

  await assertFails(
    getDoc(doc(db, 'profiles/secadmin'))
  );
});

test('secondary admin can create catalog reference only in assigned PDV', async () => {
  const db = secondary();

  await assertSucceeds(
    setDoc(doc(db, 'catalog/new-a'), {
      pdvId: PDV_A,
      category: 0,
      reference: 'NEW-A',
      plu: '',
      ean: '',
      active: true,
      createdBy: 'secadmin@example.com'
    })
  );

  await assertFails(
    setDoc(doc(db, 'catalog/new-b'), {
      pdvId: PDV_B,
      category: 0,
      reference: 'NEW-B',
      plu: '',
      ean: '',
      active: true,
      createdBy: 'secadmin@example.com'
    })
  );
});

test('normal user cannot create or edit catalog references', async () => {
  const db = normalA();

  await assertFails(
    setDoc(doc(db, 'catalog/user-ref'), {
      pdvId: PDV_A,
      category: 0,
      reference: 'USER-REF',
      plu: '',
      ean: '',
      active: true,
      createdBy: 'usuario@example.com'
    })
  );

  await assertFails(
    updateDoc(doc(db, 'catalog/ref-a'), {
      active: false
    })
  );
});

test('secondary admin can update goals only in assigned PDV', async () => {
  const db = secondary();

  await assertSucceeds(
    updateDoc(doc(db, 'settings/goals'), {
      pdvId: PDV_A,
      goals: {
        tv: 1500
      }
    })
  );

  await assertFails(
    updateDoc(doc(db, `settings/goals_${PDV_B}`), {
      pdvId: PDV_B,
      goals: {
        tv: 2500
      }
    })
  );
});

test('user cannot move a sale document to another PDV', async () => {
  const db = normalA();

  await assertFails(
    updateDoc(doc(db, 'sales/sale-a'), {
      pdvId: PDV_B
    })
  );
});

test('normal user cannot access or delete data outside assigned PDV', async () => {
  const db = normalA();

  // No puede consultar datos de otro PDV
  await assertFails(
    getDoc(doc(db, 'catalog/ref-b'))
  );

  await assertFails(
    getDoc(doc(db, 'sales/sale-b'))
  );

  await assertFails(
    getDoc(doc(db, 'daily_reports/report-b'))
  );

  // No puede eliminar ventas ni referencias de otro PDV
  await assertFails(
    deleteDoc(doc(db, 'sales/sale-b'))
  );

  await assertFails(
    deleteDoc(doc(db, 'catalog/ref-b'))
  );

  // Tampoco puede eliminar reportes de otro PDV
  await assertFails(
    deleteDoc(doc(db, 'daily_reports/report-b'))
  );
});


test('daily report creation requires own UID, assigned active PDV and expiry within seven days', async () => {
  const db = normalA();
  const withinSevenDays = Timestamp.fromMillis(Date.now() + 6 * 24 * 60 * 60 * 1000);
  const beyondSevenDays = Timestamp.fromMillis(Date.now() + 8 * 24 * 60 * 60 * 1000);
  await assertSucceeds(setDoc(doc(db, 'daily_reports/report-new-valid'), {
    pdvId: PDV_A, createdBy: 'user', reportText: 'Reporte', expiresAt: withinSevenDays
  }));
  await assertFails(setDoc(doc(db, 'daily_reports/report-new-wrong-owner'), {
    pdvId: PDV_A, createdBy: 'secadmin', reportText: 'Reporte', expiresAt: withinSevenDays
  }));
  await assertFails(setDoc(doc(db, 'daily_reports/report-new-too-long'), {
    pdvId: PDV_A, createdBy: 'user', reportText: 'Reporte', expiresAt: beyondSevenDays
  }));
  await assertFails(setDoc(doc(db, 'daily_reports/report-new-other-pdv'), {
    pdvId: PDV_B, createdBy: 'user', reportText: 'Reporte', expiresAt: withinSevenDays
  }));
});

test('assigned user can read inactive PDV metadata but cannot read its operational data', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), `pdvs/${PDV_A}`), { active: false });
  });
  const db = normalA();
  await assertSucceeds(getDoc(doc(db, `pdvs/${PDV_A}`)));
  await assertFails(getDoc(doc(db, 'sales/sale-a')));
  await assertFails(getDoc(doc(db, 'catalog/ref-a')));
});

test('secondary admin cannot manually delete shared report history', async () => {
  const db = secondary();
  await assertFails(deleteDoc(doc(db, 'daily_reports/report-a')));
  await assertFails(deleteDoc(doc(db, 'daily_reports/report-b')));
});

test('only principal admin can create or modify PDV records; no one can delete them', async () => {
  const admin = principal();
  const sec = secondary();
  await assertSucceeds(setDoc(doc(admin, 'pdvs/new-store'), { name: 'New store', active: true }));
  await assertFails(updateDoc(doc(sec, `pdvs/${PDV_A}`), { active: false }));
  await assertFails(deleteDoc(doc(admin, `pdvs/${PDV_B}`)));
});

test('secondary PDV admin cannot edit or delete another ambassador sale, even inside assigned PDV', async () => {
  const db = secondary();
  await assertFails(updateDoc(doc(db, 'sales/sale-a'), { amount: 120000 }));
  await assertFails(deleteDoc(doc(db, 'sales/sale-a')));
  await assertFails(updateDoc(doc(db, 'sales/sale-b'), { amount: 1 }));
  await assertFails(deleteDoc(doc(db, 'sales/sale-b')));
});

test('principal admin can edit and delete sales belonging to any PDV', async () => {
  const db = principal();
  await assertSucceeds(updateDoc(doc(db, 'sales/sale-a'), { amount: 130000 }));
  await assertSucceeds(updateDoc(doc(db, 'sales/sale-b'), { amount: 230000 }));
  await assertSucceeds(deleteDoc(doc(db, 'sales/sale-b')));
});

test('normal user can edit and delete only their own sales', async () => {
  const db = normalA();
  await assertSucceeds(updateDoc(doc(db, 'sales/sale-a'), { amount: 110000, amountNet: 110000, unitPriceNet: 110000, quantity: 1, updatedBy: 'usuario@example.com' }));
  await assertSucceeds(deleteDoc(doc(db, 'sales/sale-a')));
  await assertFails(deleteDoc(doc(db, 'sales/sale-b')));
});

test('sales audit can be created by the actor but cannot be modified or deleted', async () => {
  const db = normalA();
  const audit = doc(db, 'sales_audit/audit-user');
  await assertSucceeds(setDoc(audit, {
    saleId: 'sale-a', pdvId: PDV_A, ownerUid: 'user', actorUid: 'user',
    actorEmail: 'usuario@example.com', action: 'delete', reason: 'Venta mal ingresada'
  }));
  await assertFails(updateDoc(audit, { reason: 'cambiado' }));
  await assertFails(deleteDoc(audit));
  await assertFails(getDoc(audit));
});

test('secondary admin can read audit only for assigned PDV and cannot forge another actor', async () => {
  const db = secondary();
  await assertSucceeds(setDoc(doc(db, 'sales_audit/audit-admin'), {
    saleId: 'sale-a', pdvId: PDV_A, ownerUid: 'user', actorUid: 'secadmin',
    actorEmail: 'secadmin@example.com', action: 'update', reason: 'Corrección'
  }));
  await assertFails(setDoc(doc(db, 'sales_audit/audit-forged'), {
    saleId: 'sale-b', pdvId: PDV_B, ownerUid: 'other-user', actorUid: 'secadmin',
    actorEmail: 'secadmin@example.com', action: 'delete', reason: 'No autorizado'
  }));
  await assertSucceeds(getDoc(doc(db, 'sales_audit/audit-admin')));
});


test('retirar un PDV revoca el acceso a sus ventas y reportes históricos sin borrarlos', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await updateDoc(doc(db, 'profiles/user'), { pdvIds: [] });
  });

  const db = normalA();
  await assertFails(getDoc(doc(db, 'sales/sale-a')));
  await assertFails(getDoc(doc(db, 'daily_reports/report-a')));

  // El administrador principal conserva el acceso al historial intacto.
  const adminDb = principal();
  await assertSucceeds(getDoc(doc(adminDb, 'sales/sale-a')));
  await assertSucceeds(getDoc(doc(adminDb, 'daily_reports/report-a')));
});

test('una cuenta desactivada pierde acceso aunque conserve una asignación', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await updateDoc(doc(db, 'profiles/user'), { disabled: true });
  });

  const db = normalA();
  await assertFails(getDoc(doc(db, 'sales/sale-a')));
  await assertFails(getDoc(doc(db, 'daily_reports/report-a')));
});

test('administrador secundario conserva historial solo de sus PDV asignados', async () => {
  const db = secondary();
  await assertSucceeds(getDoc(doc(db, 'sales/sale-a')));
  await assertSucceeds(getDoc(doc(db, 'daily_reports/report-a')));
  await assertFails(getDoc(doc(db, 'sales/sale-b')));
  await assertFails(getDoc(doc(db, 'daily_reports/report-b')));
});

test('retirar un PDV a un administrador secundario revoca su historial, pero no el del administrador principal', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), 'profiles/secadmin'), { pdvIds: [], primaryPdvId: null });
  });

  const secDb = secondary();
  await assertFails(getDoc(doc(secDb, 'sales/sale-a')));
  await assertFails(getDoc(doc(secDb, 'daily_reports/report-a')));
  await assertFails(getDocs(query(collection(secDb, 'sales'), where('pdvId', '==', PDV_A))));

  const adminDb = principal();
  await assertSucceeds(getDoc(doc(adminDb, 'sales/sale-a')));
  await assertSucceeds(getDoc(doc(adminDb, 'daily_reports/report-a')));
});

test('una cuenta desactivada no puede consultar colecciones aunque conserve el PDV asignado', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), 'profiles/user'), { disabled: true });
  });

  const db = normalA();
  await assertFails(getDocs(query(collection(db, 'sales'), where('pdvId', '==', PDV_A))));
  await assertFails(getDocs(query(collection(db, 'daily_reports'), where('pdvId', '==', PDV_A))));
});




test('ambassador cannot invent a sale-cancelled movement without deleting the matching sale', async () => {
  const db = normalA();
  const batch = writeBatch(db);
  batch.update(doc(db, 'inventory/ref-a'), {
    quantity: 1, updatedAt: Timestamp.now(), updatedBy: 'usuario@example.com',
    updatedByUid: 'user', lastMovementId: 'fake-cancel'
  });
  batch.set(doc(db, 'inventory_movements/fake-cancel'), {
    pdvId: PDV_A, inventoryId: 'ref-a', catalogId: 'ref-a', category: 0,
    reference: 'REF-A', type: 'sale-cancelled', saleId: 'sale-a',
    previous: 0, change: 1, final: 1,
    ownerUid: 'user', ownerEmail: 'usuario@example.com'
  });
  await assertFails(batch.commit());
});

test('sale-cancelled movement is allowed only when the matching sale is deleted atomically', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await updateDoc(doc(db, 'sales/sale-a'), {
      reference: 'REF-A', category: 0, catalogId: 'ref-a', quantity: 1
    });
  });
  const db = normalA();
  const batch = writeBatch(db);
  batch.update(doc(db, 'inventory/ref-a'), {
    quantity: 1, updatedAt: Timestamp.now(), updatedBy: 'usuario@example.com',
    updatedByUid: 'user', lastMovementId: 'valid-cancel'
  });
  batch.set(doc(db, 'inventory_movements/valid-cancel'), {
    pdvId: PDV_A, inventoryId: 'ref-a', catalogId: 'ref-a', category: 0,
    reference: 'REF-A', type: 'sale-cancelled', saleId: 'sale-a',
    previous: 0, change: 1, final: 1,
    ownerUid: 'user', ownerEmail: 'usuario@example.com'
  });
  batch.delete(doc(db, 'sales/sale-a'));
  await assertSucceeds(batch.commit());
});

test('ambassador cannot create manual inventory income or adjustment movements', async () => {
  const db = normalA();
  const batch = writeBatch(db);
  batch.update(doc(db, 'inventory/ref-a'), {
    quantity: 5, updatedAt: Timestamp.now(), updatedBy: 'usuario@example.com',
    updatedByUid: 'user', lastMovementId: 'movement-user-in'
  });
  batch.set(doc(db, 'inventory_movements/movement-user-in'), {
    pdvId: PDV_A, inventoryId: 'ref-a', catalogId: 'ref-a', category: 0,
    reference: 'REF-A', type: 'in', previous: 0, change: 5, final: 5,
    ownerUid: 'user', ownerEmail: 'usuario@example.com'
  });
  await assertFails(batch.commit());
});

test('PDV administrator can create manual inventory income movement', async () => {
  const db = secondary();
  const batch = writeBatch(db);
  batch.update(doc(db, 'inventory/ref-a'), {
    quantity: 5, updatedAt: Timestamp.now(), updatedBy: 'secadmin@example.com',
    updatedByUid: 'secadmin', lastMovementId: 'movement-admin-in'
  });
  batch.set(doc(db, 'inventory_movements/movement-admin-in'), {
    pdvId: PDV_A, inventoryId: 'ref-a', catalogId: 'ref-a', category: 0,
    reference: 'REF-A', type: 'in', previous: 0, change: 5, final: 5,
    ownerUid: 'secadmin', ownerEmail: 'secadmin@example.com'
  });
  await assertSucceeds(batch.commit());
});


test('dos embajadores compitiendo por la última unidad: solo una venta se confirma', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await updateDoc(doc(db, 'inventory/ref-a'), { quantity: 1 });
    await setDoc(doc(db, 'profiles/user2'), {
      email: 'usuario2@example.com', role: 'pdv_user',
      pdvIds: [PDV_A], primaryPdvId: PDV_A
    });
  });

  const db1 = normalA();
  const db2 = testEnv.authenticatedContext('user2', {
    email: 'usuario2@example.com', email_verified: true
  }).firestore();

  async function attemptSale(db, uid, email, saleId) {
    const inventoryRef = doc(db, 'inventory/ref-a');
    const saleRef = doc(db, `sales/${saleId}`);
    const movementRef = doc(db, `inventory_movements/${saleId}`);
    return runTransaction(db, async (tx) => {
      const inventorySnap = await tx.get(inventoryRef);
      const saleSnap = await tx.get(saleRef);
      const movementSnap = await tx.get(movementRef);
      if (saleSnap.exists()) return 'already-recorded';
      if (movementSnap.exists()) throw new Error('Movimiento duplicado sin venta');
      const previous = inventorySnap.data().quantity;
      if (previous < 1) throw new Error('Inventario insuficiente');
      const final = previous - 1;
      tx.set(saleRef, {
        id: saleId, pdvId: PDV_A, date: '2026-12-08', ownerUid: uid,
        amount: 100000, amountNet: 100000, unitPriceNet: 100000,
        quantity: 1, reference: 'REF-A', category: 0, catalogId: 'ref-a'
      });
      tx.update(inventoryRef, {
        quantity: final, updatedAt: Timestamp.now(), updatedBy: email,
        updatedByUid: uid, lastMovementId: saleId
      });
      tx.set(movementRef, {
        pdvId: PDV_A, inventoryId: 'ref-a', catalogId: 'ref-a',
        category: 0, reference: 'REF-A', type: 'sale', previous,
        change: -1, final, ownerUid: uid, ownerEmail: email
      });
      return 'sold';
    });
  }

  const results = await Promise.allSettled([
    attemptSale(db1, 'user', 'usuario@example.com', 'race-sale-user1'),
    attemptSale(db2, 'user2', 'usuario2@example.com', 'race-sale-user2')
  ]);
  console.error('DETALLE TRANSACCIONES COMPETENCIA:', results.map((result, index) => ({
    intento: index + 1,
    status: result.status,
    error: result.status === 'rejected' ? { code: result.reason?.code, message: result.reason?.message } : null
  })));

  assert.equal(results.filter(x => x.status === 'fulfilled').length, 1,
    'solo una transacción debe completar la venta');
  assert.equal(results.filter(x => x.status === 'rejected').length, 1,
    'la segunda transacción debe fallar por falta de inventario');

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const inventory = await getDoc(doc(db, 'inventory/ref-a'));
    assert.equal(inventory.data().quantity, 0);
    const sales = await getDocs(query(collection(db, 'sales'), where('pdvId', '==', PDV_A)));
    const raceSales = sales.docs.filter(x => x.id.startsWith('race-sale-'));
    assert.equal(raceSales.length, 1, 'debe existir una sola venta de la carrera');
    const movements = await getDocs(collection(db, 'inventory_movements'));
    const raceMovements = movements.docs.filter(x => x.id.startsWith('race-sale-'));
    assert.equal(raceMovements.length, 1, 'debe existir un solo movimiento de inventario');
  });
});
