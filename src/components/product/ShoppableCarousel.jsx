import { useState } from 'react'
import { Link } from 'react-router-dom'
import useCartStore from '../../store/useCartStore'
import { formatPrice } from '../../utils'
import toast from 'react-hot-toast'

export default function ShoppableCarousel({ products = [] }) {
  const [active, setActive] = useState(0)
  const [sizes, setSizes] = useState({})
  const addItem = useCartStore(state => state.addItem)
  const product = products[active]

  if (!product) return null

  const selectedSize = sizes[product.id]
  const handleAdd = () => {
    if (!selectedSize) {
      toast.error('Select a size first')
      return
    }
    addItem(product, selectedSize, product.colors?.[0])
    toast.success(`${product.name} added to cart`)
  }

  return (
    <section className="px-4 md:px-8 pb-10" aria-label="Shop featured products">
      <div className="max-w-[1440px] mx-auto rounded-[28px] bg-white p-4 md:p-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#888] mb-1">Look {String(active + 1).padStart(2, '0')} · Perambur edit</p>
            <h2 className="text-[22px] md:text-[26px] font-semibold tracking-tight">Shop the look</h2>
          </div>
          <span className="hidden sm:block text-[11px] text-[#777]">Fresh drops, styled for everyday</span>
        </div>

        <div className="grid md:grid-cols-[1.1fr_0.9fr] gap-5 md:gap-8 items-stretch">
          <Link to={`/products/${product.slug}`} className="relative block overflow-hidden rounded-[22px] bg-[#f2f0ed] min-h-[300px] md:min-h-[440px] group">
            <img
              key={product.id}
              src={product.images?.[0] || product.image}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              draggable="false"
            />
            <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#222]">
              Look {String(active + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
            </span>
            <span className="absolute bottom-4 left-4 rounded-full bg-black/65 text-white px-3 py-2 text-[10px]">Explore the collection →</span>
          </Link>

          <div className="flex flex-col justify-between py-1">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#888] mb-2">{product.category}</p>
              <Link to={`/products/${product.slug}`} className="text-[21px] md:text-[28px] font-semibold leading-tight hover:opacity-60">{product.name}</Link>
              <div className="flex items-center gap-3 mt-3">
                <span className="font-semibold">{formatPrice(product.price)}</span>
                {product.comparePrice && <span className="text-sm text-[#999] line-through">{formatPrice(product.comparePrice)}</span>}
                {product.discount && <span className="text-[11px] font-semibold text-[#9b332c]">{product.discount}% off</span>}
              </div>

              <div className="mt-7">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">Select size</span>
                  <Link to={`/products/${product.slug}`} className="text-[10px] underline text-[#777]">Size guide</Link>
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label={`Sizes for ${product.name}`}>
                  {(product.sizes || []).map(size => (
                    <button key={size} type="button" onClick={() => setSizes(current => ({ ...current, [product.id]: size }))}
                      aria-pressed={selectedSize === size}
                      className={`min-w-11 h-10 px-3 rounded-full border text-xs transition-colors ${selectedSize === size ? 'bg-[#111] text-white border-[#111]' : 'border-[#ddd] hover:border-[#111]'}`}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button type="button" onClick={handleAdd} className="mt-8 w-full rounded-full bg-[#111] text-white px-5 py-4 text-xs font-semibold uppercase tracking-wider hover:bg-[#333] transition-colors flex items-center justify-center gap-2">
              Add to bag <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex gap-3 overflow-x-auto hide-scrollbar" role="tablist" aria-label="Choose a featured product">
          {products.map((item, index) => (
            <button key={item.id} type="button" role="tab" aria-selected={active === index} onClick={() => setActive(index)}
              className={`flex flex-shrink-0 items-center gap-3 rounded-2xl border p-2 pr-4 text-left transition-colors ${active === index ? 'border-[#111] bg-[#fafafa]' : 'border-[#eee] hover:border-[#aaa]'}`}>
              <img src={item.images?.[0] || item.image} alt="" className="w-12 h-14 rounded-xl object-cover bg-[#f2f0ed]" />
              <span className="max-w-[150px] text-[11px] font-medium line-clamp-2">{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
