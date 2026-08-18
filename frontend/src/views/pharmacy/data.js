import { reactive } from 'vue'

export const currency = (n) =>
  '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const today = () => new Date().toISOString().slice(0, 10)

const categories = [
  { id: 1, name: 'Antibiotics', color: '#2a7de1', icon: 'bi-capsule' },
  { id: 2, name: 'Analgesics', color: '#10b981', icon: 'bi-thermometer-half' },
  { id: 3, name: 'Antidiabetics', color: '#8b5cf6', icon: 'bi-droplet-half' },
  { id: 4, name: 'Respiratory', color: '#0ea5e9', icon: 'bi-lungs' },
  { id: 5, name: 'Cardiovascular', color: '#ef4444', icon: 'bi-heart-pulse' },
  { id: 6, name: 'Gastrointestinal', color: '#f59e0b', icon: 'bi-emoji-dizzy' },
]

const suppliers = [
  { id: 1, name: 'MediSupply Co.', contact: 'Alice Brown', phone: '+1 555 0142', email: 'orders@medisupply.com', leadTime: 3, reliability: 96 },
  { id: 2, name: 'PharmaLink Ltd.', contact: 'Carlos Mendez', phone: '+1 555 0198', email: 'sales@pharmalink.com', leadTime: 5, reliability: 91 },
  { id: 3, name: 'CareTherapeutics', contact: 'Priya Nair', phone: '+1 555 0177', email: 'procure@caretx.com', leadTime: 2, reliability: 98 },
  { id: 4, name: 'Global Meds', contact: 'Tom Wright', phone: '+1 555 0123', email: 'info@globalmeds.com', leadTime: 7, reliability: 84 },
]

const medicines = [
  { id: 1, name: 'Amoxicillin 500mg', categoryId: 1, stock: 120, min: 40, unit: 'box', price: 12.5, cost: 7.8, expiry: '2026-11-30', supplierId: 1 },
  { id: 2, name: 'Paracetamol 1g', categoryId: 2, stock: 18, min: 50, unit: 'box', price: 6.0, cost: 3.2, expiry: '2027-02-15', supplierId: 3 },
  { id: 3, name: 'Ibuprofen 400mg', categoryId: 2, stock: 75, min: 30, unit: 'box', price: 8.2, cost: 4.5, expiry: '2026-09-10', supplierId: 1 },
  { id: 4, name: 'Metformin 850mg', categoryId: 3, stock: 22, min: 35, unit: 'box', price: 9.9, cost: 5.1, expiry: '2027-05-22', supplierId: 2 },
  { id: 5, name: 'Salbutamol Inhaler', categoryId: 4, stock: 140, min: 25, unit: 'unit', price: 14.0, cost: 8.0, expiry: '2026-12-01', supplierId: 3 },
  { id: 6, name: 'Amlodipine 5mg', categoryId: 5, stock: 64, min: 20, unit: 'box', price: 11.3, cost: 6.4, expiry: '2027-01-18', supplierId: 4 },
  { id: 7, name: 'Omeprazole 20mg', categoryId: 6, stock: 12, min: 30, unit: 'box', price: 10.5, cost: 5.9, expiry: '2026-08-30', supplierId: 2 },
  { id: 8, name: 'Azithromycin 250mg', categoryId: 1, stock: 95, min: 25, unit: 'box', price: 15.4, cost: 9.2, expiry: '2027-03-12', supplierId: 1 },
]

const prescriptions = [
  { id: 'RX-1024', patient: 'James Wilson', doctor: 'Dr. Sarah Lee', items: 3, total: 38.4, status: 'pending', date: '2026-08-18' },
  { id: 'RX-1025', patient: 'Maria Garcia', doctor: 'Dr. Paul Kim', items: 2, total: 22.0, status: 'dispensed', date: '2026-08-18' },
  { id: 'RX-1026', patient: 'Liam Chen', doctor: 'Dr. Sarah Lee', items: 1, total: 14.0, status: 'pending', date: '2026-08-17' },
  { id: 'RX-1027', patient: 'Ava Thompson', doctor: 'Dr. Omar Said', items: 4, total: 51.2, status: 'cancelled', date: '2026-08-17' },
  { id: 'RX-1028', patient: 'Noah Patel', doctor: 'Dr. Paul Kim', items: 2, total: 19.8, status: 'dispensed', date: '2026-08-16' },
]

let saleSeq = 1008
const sales = [
  { id: 'S-1001', invoice: 'INV-1001', customer: 'Walk-in', items: 3, total: 41.0, method: 'Cash', cashier: 'Pharmacist', date: '2026-08-18 09:42' },
  { id: 'S-1002', invoice: 'INV-1002', customer: 'James Wilson', items: 2, total: 38.4, method: 'Card', cashier: 'Pharmacist', date: '2026-08-18 10:15' },
  { id: 'S-1003', invoice: 'INV-1003', customer: 'Walk-in', items: 1, total: 14.0, method: 'Mobile', cashier: 'Pharmacist', date: '2026-08-18 11:03' },
  { id: 'S-1004', invoice: 'INV-1004', customer: 'Maria Garcia', items: 5, total: 72.5, method: 'Card', cashier: 'Pharmacist', date: '2026-08-17 16:20' },
  { id: 'S-1005', invoice: 'INV-1005', customer: 'Walk-in', items: 2, total: 24.6, method: 'Cash', cashier: 'Pharmacist', date: '2026-08-17 14:05' },
]

const stock = [
  { id: 1, medicine: 'Amoxicillin 500mg', type: 'purchase', qty: 100, balance: 120, ref: 'PO-204', date: '2026-08-15' },
  { id: 2, medicine: 'Paracetamol 1g', type: 'sale', qty: -8, balance: 18, ref: 'S-1003', date: '2026-08-18' },
  { id: 3, medicine: 'Omeprazole 20mg', type: 'adjust', qty: -3, balance: 12, ref: 'ADJ-09', date: '2026-08-17' },
  { id: 4, medicine: 'Salbutamol Inhaler', type: 'sale', qty: -2, balance: 140, ref: 'S-1002', date: '2026-08-18' },
  { id: 5, medicine: 'Metformin 850mg', type: 'purchase', qty: 60, balance: 22, ref: 'PO-207', date: '2026-08-14' },
]

export const pharmacy = reactive({
  categories,
  suppliers,
  medicines,
  prescriptions,
  sales,
  stock,
  saleSeq,
})

export const catName = (id) => categories.find((c) => c.id === id)?.name || '—'
export const catMeta = (id) => categories.find((c) => c.id === id) || { name: '—', color: 'var(--gray-400)', icon: 'bi-question' }
export const supName = (id) => suppliers.find((s) => s.id === id)?.name || '—'

export const lowStockCount = () => medicines.filter((m) => m.stock <= m.min).length
export const totalValue = () => medicines.reduce((s, m) => s + m.stock * m.cost, 0)
export const todaySales = () => sales.filter((s) => s.date.startsWith(today())).reduce((s, x) => s + x.total, 0)

export function addSale({ items, method, customer }) {
  const total = items.reduce((s, i) => s + i.qty * i.price, 0)
  const seq = ++pharmacy.saleSeq
  const sale = {
    id: 'S-' + seq,
    invoice: 'INV-' + seq,
    customer: customer || 'Walk-in',
    items: items.length,
    total: Math.round(total * 100) / 100,
    method: method || 'Cash',
    cashier: 'Pharmacist',
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
  }
  pharmacy.sales.unshift(sale)
  items.forEach((i) => {
    const med = pharmacy.medicines.find((m) => m.id === i.id)
    if (med) {
      med.stock = Math.max(0, med.stock - i.qty)
      pharmacy.stock.unshift({
        id: pharmacy.stock.length + 1,
        medicine: med.name,
        type: 'sale',
        qty: -i.qty,
        balance: med.stock,
        ref: sale.id,
        date: today(),
      })
    }
  })
  return sale
}
