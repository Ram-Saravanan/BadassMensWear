import { motion, useReducedMotion } from 'framer-motion'
import { formatPrice } from '../../utils'

const Row = ({ label, value, bold }) => (
  <div className={`flex justify-between gap-3 ${bold ? 'text-[14px] font-bold' : ''}`}>
    <span className="min-w-0 truncate">{label}</span><span className="shrink-0">{value}</span>
  </div>
)

// Payments are not connected, so this is an estimate and must never read as a paid receipt.
export default function ReceiptPrinter({ items, totals }) {
  const still = useReducedMotion()
  return (
    <div className="mx-auto w-full max-w-[340px]">
      <div className="relative z-10 h-5 rounded-full bg-[#111] shadow-lg">
        <div className="absolute inset-x-4 top-2 h-1 rounded-full bg-black" />
      </div>
      {/* The window clips the paper, so it appears to feed out of the slot. */}
      <div className="-mt-2.5 overflow-hidden px-4 pb-4">
        <motion.div
          initial={still ? false : { y: '-100%' }}
          animate={{ y: 0 }}
          transition={{ duration: 2.4, ease: 'linear' }}
          className="bg-[#FFFDF8] px-5 pb-6 pt-8 font-mono text-[11px] uppercase text-[#101010] shadow-md"
        >
          <p className="text-center text-[15px] font-bold">Badass Menswear</p>
          <p className="mt-1 text-center">Estimate · Not paid</p>
          <div className="my-3 space-y-1 border-y border-dashed border-[#999] py-3">
            {items.map(i => <Row key={i.key} label={`${i.quantity} × ${i.product.name} (${i.selectedSize})`} value={formatPrice(i.product.price * i.quantity)} />)}
          </div>
          <div className="space-y-1">
            <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
            {totals.discount > 0 && <Row label="Discount" value={`-${formatPrice(totals.discount)}`} />}
            <Row label="Tax" value={formatPrice(totals.tax)} />
            <Row label="Shipping" value={totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)} />
            <Row label="Total" value={formatPrice(totals.total)} bold />
          </div>
          <p className="mt-4 border-t border-dashed border-[#999] pt-3 text-center">No order placed. No payment taken.</p>
        </motion.div>
      </div>
    </div>
  )
}
