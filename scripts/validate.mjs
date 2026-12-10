import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const worker = path.join(root, 'cloudflare/worker.js');
const rules = fs.readFileSync(path.join(root, 'firestore/firestore.rules'), 'utf8');
const test = path.join(root, 'test/security.test.js');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const testSource = fs.readFileSync(test, 'utf8');
const checks = [];

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicateIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (duplicateIds.length) throw new Error(`IDs HTML duplicados: ${duplicateIds.join(', ')}`);
checks.push(`HTML: ${ids.length} IDs únicos`);

const scripts = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
if (scripts.length !== 1) throw new Error(`Se esperaba un módulo JS en HTML; encontrados ${scripts.length}`);
const temp = '/tmp/hyundai-multipdv-index-check.mjs';
fs.writeFileSync(temp, scripts[0][1]);
let result = spawnSync(process.execPath, ['--check', temp], { encoding: 'utf8' });
fs.rmSync(temp, { force: true });
if (result.status !== 0) throw new Error(result.stderr || 'Error de sintaxis en HTML module');
checks.push('HTML module: sintaxis correcta');

for (const file of [worker, test]) {
  result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || `Error de sintaxis: ${file}`);
}
checks.push('Worker y pruebas: sintaxis correcta');

for (const required of [
  'function profileHasPdv(pdvId)',
  'function hasPdv(pdvId)',
  'data.active == true',
  'allow delete: if principalAdmin();',
  'match /sales_audit/{auditId}',
  "request.resource.data.type in ['sale', 'sale-cancelled', 'in', 'adjust']",
  'isPdvAdmin(resource.data.pdvId)',
  'match /competitor_brands/{brandId}',
  'allow read: if profileEnabled();',
  'allow create, update, delete: if principalAdmin();'
]) if (!rules.includes(required)) throw new Error(`Falta control de seguridad en reglas: ${required}`);
checks.push('Reglas: PDV activo, gestión de ventas por rol, auditoría inmutable y reversión de inventario');

for (const required of [
  'isPrincipalAdmin||activeProfile.role==="pdv_admin"',
  'pdvDocs=await Promise.all(assignedPdvIds.map',
  'function canManageDirectLoad()',
  'activeProfile?.role==="pdv_admin"',
  'assignedPdvIds.includes(activePdvId)',
  'if(!canLoad)return;',
  'managedUserPdvIds',
  'managedUserPrimaryPdv',
  'callAdmin("createManagedUser",{name,email,pdvIds,primaryPdvId,role})',
  'data-edit-sale',
  'deleteSaleWithAudit',
  'editSaleWithAudit',
  'renderSalesAudit'
]) if (!html.includes(required)) throw new Error(`Falta integración de rol en interfaz: ${required}`);
checks.push('Interfaz: roles separados, edición/eliminación de ventas e historial de auditoría');

for (const required of [
  'id="rAddCompetitor"',
  'id="rCompBrand"',
  'id="rCompSize"',
  'id="rCompQty"',
  'data-edit-brand',
  'data-delete-brand',
  'function competitionGrouped(date)',
  'parseCompetitionSizes(raw)',
  'competition:competitionForDate(reportDate)',
  'id="rGenerate"',
  'id="rShare"',
  'id="newCompetitorBrand"',
  'data-brand-retire',
  'data-brand-restore',
  'function renderCompetitorBrandSelect()'
]) if (!html.includes(required)) throw new Error(`Falta función de competencia/reporte: ${required}`);
if (html.includes('id="rCopy"') || html.includes('Copiar para WhatsApp')) throw new Error('La tercera opción de copiar aún está visible');
checks.push('Cierre diario: marcas y tamaños configurables, competencia aislada y guardada en reporte de 7 días');


for (const required of ['assertActivePdvs', 'deleteAuthUser', 'scheduled: async', 'cleanupExpiredDailyReports'])
  if (!fs.readFileSync(worker, 'utf8').includes(required)) throw new Error(`Falta función Worker: ${required}`);
checks.push('Worker: valida PDV, revierte cuentas incompletas y limpia reportes vencidos');

const testCount = (testSource.match(/^test\(/gm) || []).length;
if (testCount < 19) throw new Error(`Se esperaban al menos 15 pruebas de reglas; encontradas ${testCount}`);
if (!pkg.scripts?.['test:rules']?.includes('--project demo-no-project')) throw new Error('El proyecto del emulador no coincide con PROJECT_ID en las pruebas');
if (!testSource.includes("const PROJECT_ID = 'demo-no-project'")) throw new Error('PROJECT_ID de pruebas no coincide con el emulador');
checks.push(`Pruebas de reglas preparadas: ${testCount} · proyecto de emulador coherente`);

for (const required of [
  'if(!isPrincipalAdmin){detail.innerHTML=',
  'data-settings-go="security"',
  'which==="reports"',
  'which==="backup"',
  'showScreen("allSalesPanel")',
  'retención de 7 días y la limpieza automática'
]) if (!html.includes(required)) throw new Error(`Falta módulo de configuración: ${required}`);
checks.push('Configuración: acceso restringido al administrador principal, roles, seguridad, reporte, respaldos y sistema');
for (const required of [
  '\"sale-cancelled\":\"Anulación de venta\"',
  'const pdvLabel=id=>pdvOptions.find',
  'x.saleId,x.reason',
  'const localDate=d=>',
  'Los filtros de fecha, categoría y tipo se consultan directamente en Firestore',
  'where(\"category\",\"==\",Number(category))',
  'where(\"type\",\"==\",type)',
  'Timestamp.fromDate(new Date(y,m-1,d,0,0,0,0))',
  'startAfter(cursor)',
  'loadInventoryMovementPage("next")'
]) if (!html.includes(required)) throw new Error(`Falta detalle en historial de inventario: ${required}`);
checks.push('Historial de inventario: PDV, tipo de movimiento, existencias antes/después, responsable, motivo y fecha local');
const indexConfig = JSON.parse(fs.readFileSync(path.join(root, 'firestore.indexes.json'), 'utf8'));
if (!indexConfig.indexes.some(x => x.collectionGroup === 'inventory_movements' && x.fields.some(f => f.fieldPath === 'createdAt'))) throw new Error('Faltan índices para el historial de inventario');
checks.push(`Índices Firestore preparados: ${indexConfig.indexes.length} para historial global filtrado`);
for (const required of [
  'id="generateInventoryPdvReport"',
  'id="exportInventoryPdvReport"',
  'async function generateInventoryPdvReport()',
  'scopedCollection("inventory_movements",page)',
  'inventoryPdvReportSummary',
  'Resumen por PDV',
  'Detalle referencias',
  'Las entradas y salidas corresponden al rango elegido; las existencias son el saldo actual'
]) if (!html.includes(required)) throw new Error(`Falta informe de inventario por PDV: ${required}`);
checks.push('Informe de inventario por PDV: saldos actuales, entradas/salidas por periodo, agotados y Excel');

for (const required of [
  'id="inventoryDashboard"',
  'id="inventoryLowStockThreshold"',
  'data-inventory-status="out"',
  'data-inventory-status="low"',
  'function renderInventory()',
  'inventoryStatusFilter==="available"',
  'Pocas unidades',
  'id="inventoryPdvCategoryComparison"',
  'Comparativo de existencias por PDV y categoría',
  'comparisonRows=new Map()',
  'row.units+=qty',
  'id="exportInventoryCurrentStock"',
  'function exportInventoryCurrentStock()',
  'Alertas agotados y bajos',
  'Existencias actuales'
]) if (!html.includes(required)) throw new Error(`Falta panel visual de inventario: ${required}`);
checks.push('Panel de inventario: indicadores, umbral configurable, filtros por estado y comparativo PDV/categoría');

for (const required of [
  'category goal-card',
  'goal-status',
  'Necesitas acelerar',
  'Vas al ritmo',
  'Meta alcanzada',
  'goal-projection',
  'Venta diaria necesaria',
  'data-goal="${i}"'
]) if (!html.includes(required)) throw new Error(`Falta tablero visual de metas por categoría: ${required}`);
checks.push('Metas por categoría: tarjetas móviles, semáforo de ritmo, proyección, venta diaria necesaria y metas 80/90/100/111');

for (const required of [
  'function goalsDocumentId(pdvId)',
  'doc(cloudDb,"settings",goalsDocumentId(requireActivePdv()))',
  'goalsUnsub=onSnapshot(goalRef',
  'names.reduce((a,_,i)=>a+goal(i),0)',
  'names.reduce((sum,_,i)=>sum+Number(db.goals[`${month}_${i}`]||0),0)',
  'if(!syncReady||!currentUser||!isAdmin)throw new Error("Solo el administrador puede modificar las metas.")',
  'document.querySelectorAll("[data-goal]").forEach(el=>el.addEventListener("change"',
  'function reportMonthTotals(month=selectedMonth(),pdvId=activePdvId)'
]) if (!html.includes(required)) throw new Error(`Falta conexión de metas/administración: ${required}`);
checks.push('Metas: cuatro categorías suman la meta general, guardado y escucha en Firestore por PDV, edición limitada a administradores y presupuesto coherente en reporte');

for (const required of [
  'if(!activePdvId){',
  's.date===date&&s.pdvId===activePdvId',
  'x.pdvId===activePdvId&&x.directMonth===month',
  '`direct-${activePdvId}-${month}-${categoryIndex}`',
  'const total=amounts.reduce((a,v)=>a+v,0)',
  'const units=rows.filter(s=>s.source!=="direct-category")'
]) if (!html.includes(required)) throw new Error(`Falta aislamiento/consolidación del cierre diario: ${required}`);
checks.push('Cierre diario: PDV único, carga manual incluida una vez en total por categoría y competencia separada');
for (const required of [
  'navigator.share',
  "navigator.share({title:'Cierre diario Hyundai',text:out})",
  "https://api.whatsapp.com/send?text=",
  "https://web.whatsapp.com/send?text=",
  "await saveDailyReport()"
]) if (!html.includes(required)) throw new Error(`Falta flujo compatible de compartir cierre: ${required}`);
if (html.includes('whatsapp://send')) throw new Error('No se permite navegar al esquema whatsapp:// desde WebView');
checks.push('WhatsApp: menú nativo de compartir en móviles, enlaces HTTPS de respaldo y guardado previo en Firebase');
for (const required of [
  "request.resource.data.get('source', '') == 'direct-category'",
  'isPdvAdmin(request.resource.data.pdvId)',
  "resource.data.get('source', '') == 'direct-category'",
  'isPdvAdmin(resource.data.pdvId)'
]) if (!rules.includes(required)) throw new Error(`Falta permiso seguro de carga directa por PDV: ${required}`);
checks.push('Carga directa: administrador principal global y administrador de PDV solo en tiendas asignadas; embajadores bloqueados');

console.log(checks.map(x => `OK · ${x}`).join('\n'));
