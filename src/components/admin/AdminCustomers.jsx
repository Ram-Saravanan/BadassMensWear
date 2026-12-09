import { useState, useMemo } from 'react'
import PropTypes from 'prop-types'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAdminStore } from '../../store/useAdminStore'
import toast from 'react-hot-toast'

const customerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  location: z.string().min(2, 'Location is required'),
})

const ITEMS_PER_PAGE = 10

const STATUS_COLORS = {
  Delivered: 'bg-emerald-100 text-emerald-700',
  Shipped: 'bg-blue-100 text-blue-700',
  Cancelled: 'bg-red-100 text-red-700',
  Processing: 'bg-amber-100 text-amber-700',
}

export default function AdminCustomers() {
  const { customers, orders } = useAdminStore()
  const [selectedEmail, setSelectedEmail] = useState(null)
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [editingCustomer, setEditingCustomer] = useState(null)

  // Attach each customer's orders and total spent
  const enriched = useMemo(() => customers.map(c => {
    const history = orders.filter(o => o.email === c.email || o.customer === c.name)
    const totalSpent = history.reduce((sum, o) => sum + o.amount, 0)
    return { ...c, history, orderCount: history.length, totalSpent }
  }), [customers, orders])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return enriched.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
  }, [enriched, search])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const pageCustomers = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
  const selectedCustomer = enriched.find(c => c.email === selectedEmail) || null

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-xl">search</span>
          <input value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1) }} placeholder="Search by name or email..." className="w-full pl-10 pr-4 py-2.5 border border-outline-variant/50 bg-white text-sm focus:outline-none focus:border-primary" />
        </div>
        <button onClick={() => setEditingCustomer({})} className="bg-primary text-on-primary px-6 py-2.5 text-xs font-semibold uppercase tracking-widest hover:bg-secondary transition-colors flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">add</span>
          Add Customer
        </button>
      </div>

      <div className="bg-white border border-outline-variant/30 flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-lowest border-b border-outline-variant/30">
              <tr>
                {['Customer', 'Location', 'Orders', 'Total Spent', 'Last Order'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {pageCustomers.map(c => (
                <tr key={c.email} className="hover:bg-surface-container-lowest/50 cursor-pointer" onClick={() => setSelectedEmail(c.email)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary text-on-primary rounded-full flex items-center justify-center text-sm font-bold">{c.name.charAt(0)}</div>
                      <div>
                        <p className="font-semibold text-primary leading-tight">{c.name}{c.banned && <span className="ml-2 text-[10px] font-bold uppercase text-red-600">Banned</span>}</p>
                        <p className="text-[10px] text-on-surface-variant">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">{c.location}</td>
                  <td className="px-4 py-3 font-semibold">{c.orderCount}</td>
                  <td className="px-4 py-3 font-bold text-primary">₹{c.totalSpent.toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs text-on-surface-variant">{c.history[c.history.length - 1]?.date || '—'}</td>
                </tr>
              ))}
              {pageCustomers.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 text-on-surface-variant">No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="border-t border-outline-variant/30 p-4 flex items-center justify-between bg-surface-container-lowest">
            <span className="text-xs text-on-surface-variant font-semibold">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} customers
            </span>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1.5 border border-outline-variant/50 text-xs font-bold uppercase tracking-widest disabled:opacity-50 hover:bg-surface-variant/30">Prev</button>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1.5 border border-outline-variant/50 text-xs font-bold uppercase tracking-widest disabled:opacity-50 hover:bg-surface-variant/30">Next</button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedCustomer && <CustomerProfilePanel key={selectedCustomer.email} customer={selectedCustomer} onClose={() => setSelectedEmail(null)} onEdit={() => setEditingCustomer(selectedCustomer)} />}
      </AnimatePresence>

      <AnimatePresence>
        {editingCustomer !== null && (
          <CustomerEditorPanel customer={editingCustomer} isNew={!editingCustomer.email} onClose={() => setEditingCustomer(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Profile Panel: contact info, orders, notes, ban/delete ─────────────────
function CustomerProfilePanel({ customer, onClose, onEdit }) {
  const { addCustomerNote, banCustomer, deleteCustomer } = useAdminStore()
  const [noteInput, setNoteInput] = useState('')

  const handleAddNote = () => {
    if (!noteInput.trim()) return
    addCustomerNote(customer.email, noteInput.trim())
    setNoteInput('')
    toast.success('Note saved!')
  }

  const handleBan = () => {
    const willBan = !customer.banned
    banCustomer(customer.email)
    toast.success(willBan ? 'Customer banned.' : 'Customer unbanned.')
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to completely delete this customer? This cannot be undone.')) {
      deleteCustomer(customer.email)
      toast.success('Customer deleted')
      onClose()
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 flex justify-end" onClick={onClose}
    >
      <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        onClick={e => e.stopPropagation()}
        className="bg-surface-container-lowest w-full max-w-xl h-full shadow-2xl flex flex-col"
      >
        <div className="bg-white border-b border-outline-variant/30 px-6 py-5">
          {customer.banned && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold uppercase tracking-widest px-3 py-2 mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">block</span> This customer account is banned
            </div>
          )}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary text-on-primary rounded-full flex items-center justify-center text-xl font-bold">{customer.name.charAt(0)}</div>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-xl text-primary truncate flex items-center gap-2">
                {customer.name}
                <button onClick={onEdit} className="material-symbols-outlined text-[16px] text-outline hover:text-primary transition-colors">edit</button>
              </h2>
              <p className="text-sm text-on-surface-variant">{customer.email}</p>
              <p className="text-xs text-on-surface-variant">{customer.location}</p>
            </div>
            <button onClick={onClose} className="material-symbols-outlined text-outline hover:text-primary transition-colors self-start">close</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Orders', value: customer.orderCount },
              { label: 'Total Spent', value: `₹${customer.totalSpent.toLocaleString()}` },
              { label: 'Joined', value: customer.joinDate || '—' },
            ].map(s => (
              <div key={s.label} className="bg-white border border-outline-variant/30 p-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">{s.label}</p>
                <p className="text-sm font-bold text-primary">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-outline-variant/30 overflow-hidden">
            <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant px-3 py-3">Orders</h3>
            <table className="w-full text-xs">
              <thead className="bg-surface-container-lowest border-y border-outline-variant/30">
                <tr>
                  {['Order ID', 'Product', 'Date', 'Amount', 'Status'].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 font-bold uppercase tracking-widest text-on-surface-variant">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {customer.history.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-6 text-on-surface-variant">No orders yet.</td></tr>
                ) : customer.history.map(o => (
                  <tr key={o.id}>
                    <td className="px-3 py-2.5 font-mono font-bold text-primary">{o.id}</td>
                    <td className="px-3 py-2.5 text-on-surface-variant max-w-[120px] truncate">{o.product}</td>
                    <td className="px-3 py-2.5 text-on-surface-variant">{o.date}</td>
                    <td className="px-3 py-2.5 font-bold">₹{o.amount}</td>
                    <td className="px-3 py-2.5">
                      <span className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-full ${STATUS_COLORS[o.status] || STATUS_COLORS.Processing}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-outline-variant/30 p-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">Notes</h3>
            <div className="space-y-3 mb-4">
              {(customer.notes || []).map((n, i) => (
                <div key={i} className="bg-surface-container-lowest border border-outline-variant/30 p-3">
                  <p className="text-sm text-on-surface leading-relaxed">{n.text}</p>
                  <p className="text-[10px] text-on-surface-variant mt-2 font-semibold uppercase tracking-widest">{n.author} · {n.date}</p>
                </div>
              ))}
              {(customer.notes || []).length === 0 && <p className="text-xs text-on-surface-variant">No notes yet.</p>}
            </div>
            <textarea value={noteInput} onChange={e => setNoteInput(e.target.value)} rows={2} placeholder="Write a note about this customer..." className="w-full border border-outline-variant/50 px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none mb-2" />
            <button onClick={handleAddNote} className="bg-primary text-on-primary px-5 py-2 text-xs font-bold uppercase tracking-widest hover:bg-secondary transition-colors">Save Note</button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleBan} className={`flex items-center gap-2 justify-center text-xs font-bold uppercase tracking-widest border py-2.5 transition-colors ${customer.banned ? 'border-emerald-500 text-emerald-600 hover:bg-emerald-50' : 'border-red-300 text-red-600 hover:bg-red-50'}`}>
              <span className="material-symbols-outlined text-base">{customer.banned ? 'check_circle' : 'block'}</span>
              {customer.banned ? 'Unban' : 'Ban'}
            </button>
            <button onClick={handleDelete} className="flex items-center gap-2 justify-center text-xs font-bold uppercase tracking-widest border border-red-300 text-red-600 py-2.5 hover:bg-red-50 transition-colors">
              <span className="material-symbols-outlined text-base">delete</span> Delete
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

CustomerProfilePanel.propTypes = {
  customer: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
}

// ─── Add / Edit form: name, email, location ─────────────────────────────────
function CustomerEditorPanel({ customer, isNew, onClose }) {
  const { addCustomer, updateCustomer } = useAdminStore()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: customer.name || '',
      email: customer.email || '',
      location: customer.location || '',
    }
  })

  const onSubmit = (data) => {
    if (isNew) {
      addCustomer({
        ...data,
        joinDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        notes: [],
        banned: false,
      })
      toast.success('Customer created successfully!')
    } else {
      updateCustomer(customer.email, data)
      toast.success('Customer updated successfully!')
    }
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/60 flex justify-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        onClick={e => e.stopPropagation()}
        className="bg-surface-container-lowest w-full max-w-md h-full shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/30 bg-white">
          <h2 className="font-bold text-lg uppercase tracking-widest text-primary">
            {isNew ? 'New Customer' : 'Edit Customer'}
          </h2>
          <button onClick={onClose} className="material-symbols-outlined text-outline hover:text-primary">close</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white">
          <form id="customer-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-2">Name</label>
              <input {...register('name')} className="w-full border border-outline-variant/50 px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-2">Email</label>
              <input {...register('email')} disabled={!isNew} className="w-full border border-outline-variant/50 px-3 py-2 text-sm focus:outline-none focus:border-primary disabled:opacity-50 disabled:bg-surface-variant" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              {!isNew && <p className="text-[10px] text-on-surface-variant mt-1">Email cannot be changed after creation.</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-2">Location</label>
              <input {...register('location')} className="w-full border border-outline-variant/50 px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location.message}</p>}
            </div>
          </form>
        </div>

        <div className="p-6 border-t border-outline-variant/30 bg-surface-container-lowest">
          <button type="submit" form="customer-form" className="w-full bg-primary text-on-primary py-3 text-xs font-bold uppercase tracking-widest hover:bg-secondary transition-colors">
            {isNew ? 'Create Customer' : 'Save Changes'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

CustomerEditorPanel.propTypes = {
  customer: PropTypes.object.isRequired,
  isNew: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired
}
