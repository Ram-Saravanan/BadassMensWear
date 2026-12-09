import { useEffect, useRef, useState } from 'react'
import { useAdminStore } from '../../store/useAdminStore'
import { DEFAULT_SECTIONS, DEFAULT_STORE } from '../../store/heroDefaults'
import { fileToDataUrl } from '../../utils/imageUpload'
import toast from 'react-hot-toast'

const INPUT = 'w-full border border-outline-variant/50 px-3 py-2 text-sm focus:border-primary focus:outline-none bg-white'
const BTN = 'text-[10px] font-bold uppercase tracking-widest bg-primary text-on-primary px-3 py-1.5 hover:bg-secondary'

// ── Small building blocks ─────────────────────────────────────────────────
function Field({ label, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold uppercase text-on-surface-variant block mb-1">{label}</label>
      {children}
      {hint && <p className="text-[10px] text-on-surface-variant mt-1">{hint}</p>}
    </div>
  )
}

function Text({ label, hint, value, onChange, className, ...rest }) {
  return <Field label={label} hint={hint} className={className}><input value={value ?? ''} onChange={e => onChange(e.target.value)} className={INPUT} {...rest} /></Field>
}

// Real photo upload: pick a file from the computer and it appears on the site after Publish.
function ImageField({ label, value, onChange, hint }) {
  const pick = async e => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { onChange(await fileToDataUrl(file)) } catch (err) { toast.error(err.message) }
  }
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-3">
        <div className="w-16 h-16 bg-surface-variant overflow-hidden shrink-0 flex items-center justify-center">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-outline">image</span>}
        </div>
        <label className="cursor-pointer text-[10px] font-bold uppercase tracking-widest border border-outline-variant/50 px-3 py-2 hover:bg-surface-variant/40">
          {value ? 'Change photo' : 'Upload photo'}
          <input type="file" accept="image/*" className="sr-only" onChange={pick} />
        </label>
      </div>
    </Field>
  )
}

function Switch({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{label}</span>
      <span className="relative">
        <input type="checkbox" className="sr-only" checked={checked} onChange={e => onChange(e.target.checked)} />
        <span className={`block w-9 h-5 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-surface-variant'}`} />
        <span className={`absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </span>
    </label>
  )
}

function Card({ title, help, right, children }) {
  return (
    <div className="bg-white border border-outline-variant/30 p-6">
      <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-widest text-primary">{title}</h3>
          {help && <p className="text-xs text-on-surface-variant mt-1 max-w-xl">{help}</p>}
        </div>
        {right}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

// Row of up / down / delete buttons for list items
function RowTools({ i, list, onChange, canDelete = true }) {
  const move = by => { const n = [...list]; [n[i], n[i + by]] = [n[i + by], n[i]]; onChange(n) }
  const icon = 'material-symbols-outlined text-[18px] block'
  return (
    <div className="flex items-center gap-1 text-on-surface-variant">
      <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(-1)} className="disabled:opacity-20 hover:text-primary"><span className={icon}>arrow_upward</span></button>
      <button type="button" aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(1)} className="disabled:opacity-20 hover:text-primary"><span className={icon}>arrow_downward</span></button>
      {canDelete && <button type="button" aria-label="Delete" onClick={() => onChange(list.filter((_, k) => k !== i))} className="hover:text-red-500"><span className={icon}>delete</span></button>}
    </div>
  )
}

// Tick the products to show. Nothing ticked = the site picks automatically.
function ProductChecklist({ products, value, onChange, max }) {
  return (
    <div>
      <div className="space-y-1 max-h-52 overflow-y-auto border border-outline-variant/20 p-2">
        {products.map(p => {
          const on = value.includes(p.id)
          return (
            <label key={p.id} className={`flex items-center gap-3 p-2 cursor-pointer ${on ? 'bg-primary/5' : 'hover:bg-surface-container-lowest'}`}>
              <input type="checkbox" checked={on} onChange={e => onChange(e.target.checked ? (value.length < max ? [...value, p.id] : value) : value.filter(id => id !== p.id))} className="accent-primary" />
              <img src={p.images?.[0]} alt="" className="w-8 h-8 object-cover" />
              <span className="text-xs font-semibold text-primary truncate">{p.name}</span>
            </label>
          )
        })}
      </div>
      <p className="text-[10px] text-on-surface-variant mt-1">{value.length} of {max} selected{value.length === 0 ? ' (none selected: the site chooses automatically)' : ''}</p>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function AdminStorefront() {
  const { storefrontCMS, updateStorefrontCMS, addActivity, products } = useAdminStore()
  const [cms, setCms] = useState(storefrontCMS)
  const dirty = cms !== storefrontCMS

  // Live preview: the real site in a frame, showing the draft before it is published.
  const frame = useRef(null)
  const box = useRef(null)
  const [device, setDevice] = useState('desktop')
  const [scale, setScale] = useState(0.4)
  const push = () => frame.current?.contentWindow?.__setPreviewCms?.(cms)
  useEffect(push, [cms])
  useEffect(() => {
    const fit = () => box.current && setScale(Math.min(1, (box.current.clientWidth - 16) / (device === 'mobile' ? 390 : 1280)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [device])

  const set = (key, val) => setCms(c => ({ ...c, [key]: val }))
  const setIn = (key, patch) => set(key, { ...(cms[key] || {}), ...patch })
  const editList = (key, i, patch) => set(key, cms[key].map((x, k) => (k === i ? { ...x, ...patch } : x)))

  const publish = () => {
    updateStorefrontCMS(cms)
    addActivity('Storefront changes published.')
    toast.success('Published: the website is updated')
  }
  const discard = () => { if (window.confirm('Discard all unsaved changes?')) setCms(storefrontCMS) }

  const labels = cms.sectionLabels || {}
  const store = { ...DEFAULT_STORE, ...cms.store }
  const sale = cms.flashSale || {}
  const tags = [...new Set(products.flatMap(p => p.tags || []))].sort()
  const sections = [...(cms.sections || []), ...DEFAULT_SECTIONS.filter(d => !(cms.sections || []).some(s => s.id === d.id))]

  // One editor per homepage section, keyed by the section id
  const editors = {
    hero: (
      <>
        <p className="text-xs text-on-surface-variant">The big banner at the top. Add several slides and they rotate automatically. The last two words of the heading appear in the curly italic style.</p>
        {cms.heroSlides.map((s, i) => (
          <div key={s.id} className="border border-outline-variant/30 p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Slide {i + 1}</span>
              <RowTools i={i} list={cms.heroSlides} onChange={v => set('heroSlides', v)} canDelete={cms.heroSlides.length > 1} />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <ImageField label="Main photo" value={s.image} onChange={v => editList('heroSlides', i, { image: v })} hint="Tall photos (4:5) look best." />
              <ImageField label="Second photo (optional)" value={s.image2} onChange={v => editList('heroSlides', i, { image2: v })} hint="Shown beside the main photo on wide screens." />
              <Text label="Heading" value={s.title} onChange={v => editList('heroSlides', i, { title: v })} />
              <Text label="Small text" value={s.subtitle} onChange={v => editList('heroSlides', i, { subtitle: v })} />
              <Text label="Button text" value={s.buttonText} onChange={v => editList('heroSlides', i, { buttonText: v })} />
              <Text label="Button goes to" value={s.buttonLink} onChange={v => editList('heroSlides', i, { buttonLink: v })} hint="e.g. /collections/shirts" />
              <Field label="Highlight colour for this slide">
                <input type="color" value={s.accent || cms.accent} onChange={e => editList('heroSlides', i, { accent: e.target.value })} className="h-9 w-14 p-0 border border-outline-variant/50" />
              </Field>
            </div>
          </div>
        ))}
        <button type="button" className={BTN} onClick={() => set('heroSlides', [...cms.heroSlides, { id: `s${Date.now()}`, title: 'New campaign', subtitle: '', buttonText: 'Shop now', buttonLink: '/products', image: '', accent: '' }])}>+ Add slide</button>
      </>
    ),
    categories: (
      <>
        <Text label="Section heading" value={labels.categoriesTitle} onChange={v => setIn('sectionLabels', { categoriesTitle: v })} />
        <p className="text-xs text-on-surface-variant">The spinning ring of category photos. Clicking a card opens that collection. The &quot;Collection tag&quot; must match a tag on your products.</p>
        {cms.categories.map((c, i) => (
          <div key={c.id} className="border border-outline-variant/30 p-4 grid md:grid-cols-[auto_1fr_1fr_auto] gap-4 items-end">
            <ImageField label="Photo" value={c.image} onChange={v => editList('categories', i, { image: v })} />
            <Text label="Name" value={c.name} onChange={v => editList('categories', i, { name: v })} />
            <Field label="Collection tag"><input list="tag-list" value={c.tag} onChange={e => editList('categories', i, { tag: e.target.value })} className={INPUT} /></Field>
            <RowTools i={i} list={cms.categories} onChange={v => set('categories', v)} />
          </div>
        ))}
        <datalist id="tag-list">{tags.map(t => <option key={t} value={t} />)}</datalist>
        <button type="button" className={BTN} onClick={() => set('categories', [...cms.categories, { id: `c${Date.now()}`, name: 'New category', tag: '', image: '' }])}>+ Add category</button>
      </>
    ),
    bestSellers: (
      <>
        <Text label="Section heading" value={labels.bestSellersTitle} onChange={v => setIn('sectionLabels', { bestSellersTitle: v })} />
        <Field label="Products to show"><ProductChecklist products={products} value={cms.bestSellerIds || []} onChange={v => set('bestSellerIds', v)} max={20} /></Field>
      </>
    ),
    look: (
      <>
        <Text label="Section heading" value={labels.lookTitle} onChange={v => setIn('sectionLabels', { lookTitle: v })} />
        <p className="text-xs text-on-surface-variant">The flip-book of complete outfits. Each outfit is a name, a short story and up to 4 products.</p>
        {cms.looks.map((l, i) => (
          <div key={i} className="border border-outline-variant/30 p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Outfit {i + 1}</span>
              <RowTools i={i} list={cms.looks} onChange={v => set('looks', v)} canDelete={cms.looks.length > 1} />
            </div>
            <Text label="Outfit name" value={l.name} onChange={v => editList('looks', i, { name: v })} />
            <Field label="Story"><textarea rows={2} value={l.text} onChange={e => editList('looks', i, { text: e.target.value })} className={INPUT} /></Field>
            <div className="grid md:grid-cols-2 gap-3">
              {[0, 1, 2, 3].map(k => (
                <Field key={k} label={`Product ${k + 1}`}>
                  <select value={l.slugs[k] || ''} onChange={e => { const slugs = [...l.slugs]; slugs[k] = e.target.value; editList('looks', i, { slugs: slugs.filter(Boolean) }) }} className={INPUT}>
                    <option value="">None</option>
                    {products.map(p => <option key={p.id} value={p.slug}>{p.name}</option>)}
                  </select>
                </Field>
              ))}
            </div>
          </div>
        ))}
        <button type="button" className={BTN} onClick={() => set('looks', [...cms.looks, { name: 'New outfit', text: '', slugs: [] }])}>+ Add outfit</button>
      </>
    ),
    flashSale: (
      <div className="grid md:grid-cols-2 gap-4">
        <ImageField label="Banner photo" value={sale.image} onChange={v => setIn('flashSale', { image: v })} />
        <div className="space-y-4">
          <Text label="Small line above" value={sale.eyebrow} onChange={v => setIn('flashSale', { eyebrow: v })} />
          <Text label="Big word" value={sale.title} onChange={v => setIn('flashSale', { title: v })} hint="The discount % is added automatically from your product prices." />
        </div>
        <Text label="Button text" value={sale.ctaText} onChange={v => setIn('flashSale', { ctaText: v })} />
        <Text label="Button goes to" value={sale.ctaLink} onChange={v => setIn('flashSale', { ctaLink: v })} hint="e.g. /collections/sale" />
        <div className="md:col-span-2 flex flex-wrap items-center gap-4">
          <Switch label="Show countdown timer" checked={!!sale.useDeadlineDate} onChange={v => setIn('flashSale', { useDeadlineDate: v })} />
          {sale.useDeadlineDate && <input type="datetime-local" value={sale.deadlineDate || ''} onChange={e => setIn('flashSale', { deadlineDate: e.target.value })} className="border border-outline-variant/50 px-3 py-2 text-sm" />}
        </div>
      </div>
    ),
    newArrivals: (
      <>
        <Text label="Section heading" value={labels.newArrivalsTitle} onChange={v => setIn('sectionLabels', { newArrivalsTitle: v })} />
        <Field label="Products to show (first one is the big feature)"><ProductChecklist products={products} value={cms.newArrivalIds || []} onChange={v => set('newArrivalIds', v)} max={8} /></Field>
      </>
    ),
    store: (
      <div className="grid md:grid-cols-2 gap-4">
        <ImageField label="Store photo" value={store.image} onChange={v => setIn('store', { image: v })} />
        <div className="space-y-4">
          <Text label="Heading" value={store.title} onChange={v => setIn('store', { title: v })} />
          <Text label="Button text" value={store.buttonText} onChange={v => setIn('store', { buttonText: v })} />
        </div>
        <Field label="Text" className="md:col-span-2"><textarea rows={2} value={store.text} onChange={e => setIn('store', { text: e.target.value })} className={INPUT} /></Field>
        <Text label="Store address or place name" value={store.mapQuery} onChange={v => setIn('store', { mapQuery: v })} className="md:col-span-2" hint="Used for the map and the directions button. Type it like you would in Google Maps." />
        {store.perks.map((perk, i) => (
          <div key={i} className="border border-outline-variant/30 p-3 space-y-2">
            <Text label={`Promise ${i + 1} title`} value={perk.title} onChange={v => setIn('store', { perks: store.perks.map((x, k) => (k === i ? { ...x, title: v } : x)) })} />
            <Text label="Text" value={perk.copy} onChange={v => setIn('store', { perks: store.perks.map((x, k) => (k === i ? { ...x, copy: v } : x)) })} />
          </div>
        ))}
      </div>
    ),
  }

  const moveSection = (i, by) => { const n = [...sections]; [n[i], n[i + by]] = [n[i + by], n[i]]; set('sections', n) }

  return (
    <div className="grid xl:grid-cols-[minmax(0,1fr)_460px] gap-6 items-start">
    <div className="space-y-6 min-w-0">
      <div className="liquid-glass bg-white/80 backdrop-blur-md border border-white/40 rounded-[22px] shadow-sm px-5 py-3 flex flex-wrap justify-between items-center gap-4 sticky top-0 z-10">
        <div>
          <h2 className="text-xl font-bold uppercase tracking-tighter text-primary">Website</h2>
          <p className="text-xs text-on-surface-variant mt-1">Everything here appears on the real website after you press Publish.{dirty && <span className="text-amber-600 font-semibold"> You have unpublished changes.</span>}</p>
        </div>
        <div className="flex gap-3 items-center">
          <a href="/" target="_blank" rel="noreferrer" className="text-xs font-bold uppercase tracking-widest text-on-surface-variant hover:text-primary">View site ↗</a>
          <button onClick={discard} disabled={!dirty} className="text-xs font-bold uppercase tracking-widest text-on-surface-variant hover:text-error disabled:opacity-30">Discard</button>
          <button onClick={publish} disabled={!dirty} className="bg-primary text-on-primary px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-secondary disabled:opacity-40">Publish</button>
        </div>
      </div>

      <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">On every page</h3>

      <Card title="Highlight colour" help="Used for buttons and highlighted words across the site. Each hero slide can override it.">
        <div className="flex gap-2 items-center">
          <input type="color" aria-label="Highlight colour" value={cms.accent} onChange={e => set('accent', e.target.value)} className="h-9 w-14 p-0 border border-outline-variant/50" />
          <input value={cms.accent} onChange={e => set('accent', e.target.value)} className={`${INPUT} font-mono max-w-[140px]`} />
        </div>
      </Card>

      <Card title="Top band text" help="The scrolling black band under the menu. Tick to show a message, edit its words, or add new ones."
        right={<div className="flex items-center gap-3">
          <select value={cms.tickerSpeed || 'normal'} onChange={e => set('tickerSpeed', e.target.value)} className="border border-outline-variant/50 px-3 py-1.5 text-xs bg-white">
            <option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option>
          </select>
          <button className={BTN} onClick={() => set('tickerItems', [...cms.tickerItems, { id: `t${Date.now()}`, text: 'New message', active: true }])}>+ Add</button>
        </div>}>
        {cms.tickerItems.map((t, i) => (
          <div key={t.id} className="flex items-center gap-3">
            <input type="checkbox" aria-label="Show this message" checked={t.active} onChange={e => editList('tickerItems', i, { active: e.target.checked })} />
            <input value={t.text} onChange={e => editList('tickerItems', i, { text: e.target.value })} className={`${INPUT} uppercase`} />
            <RowTools i={i} list={cms.tickerItems} onChange={v => set('tickerItems', v)} />
          </div>
        ))}
      </Card>

      <Card title="Menu links" help="The links in the top menu."
        right={<button className={BTN} onClick={() => set('navigation', [...cms.navigation, { id: Date.now(), label: 'New link', url: '/products' }])}>+ Add</button>}>
        {cms.navigation.map((n, i) => (
          <div key={n.id} className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center">
            <input aria-label="Link name" value={n.label} onChange={e => editList('navigation', i, { label: e.target.value })} className={INPUT} />
            <input aria-label="Link address" value={n.url} onChange={e => editList('navigation', i, { url: e.target.value })} className={`${INPUT} font-mono`} />
            <RowTools i={i} list={cms.navigation} onChange={v => set('navigation', v)} />
          </div>
        ))}
      </Card>

      <Card title="Instagram" help="Where the Instagram link in the footer goes.">
        <Text label="Instagram page link" value={cms.instagramUrl} onChange={v => set('instagramUrl', v)} placeholder="https://instagram.com/your-store" />
      </Card>

      <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant pt-2">Homepage, top to bottom</h3>

      {sections.map((sec, i) => (
        <Card key={sec.id} title={sec.label}
          right={<div className="flex items-center gap-4">
            <Switch label={sec.visible === false ? 'Hidden' : 'Shown'} checked={sec.visible !== false} onChange={v => set('sections', sections.map(s => (s.id === sec.id ? { ...s, visible: v } : s)))} />
            <div className="flex text-on-surface-variant">
              <button aria-label="Move section up" disabled={i === 0} onClick={() => moveSection(i, -1)} className="disabled:opacity-20 hover:text-primary"><span className="material-symbols-outlined text-[20px] block">arrow_upward</span></button>
              <button aria-label="Move section down" disabled={i === sections.length - 1} onClick={() => moveSection(i, 1)} className="disabled:opacity-20 hover:text-primary"><span className="material-symbols-outlined text-[20px] block">arrow_downward</span></button>
            </div>
          </div>}>
          {sec.visible !== false ? editors[sec.id] : <p className="text-xs text-on-surface-variant">This section is hidden on the website. Turn it on to edit it.</p>}
        </Card>
      ))}
    </div>

    {/* Live preview: the real site, with the draft applied */}
    <aside className="hidden xl:flex flex-col sticky top-0 h-[calc(100dvh-8rem)]">
      <div className="flex justify-between items-center mb-2 px-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Live preview</p>
        <div className="flex gap-2">
          {['desktop', 'mobile'].map(d => (
            <button key={d} type="button" aria-label={`${d} preview`} onClick={() => setDevice(d)} className={`material-symbols-outlined text-[20px] ${device === d ? 'text-primary' : 'text-on-surface-variant'}`}>{d === 'desktop' ? 'desktop_mac' : 'smartphone'}</button>
          ))}
        </div>
      </div>
      <div ref={box} className="flex-1 min-h-0 bg-white border border-outline-variant/30 rounded-2xl overflow-hidden p-2">
        <div style={{ width: (device === 'mobile' ? 390 : 1280) * scale, height: '100%', margin: '0 auto', overflow: 'hidden' }}>
          <iframe ref={frame} onLoad={push} title="Website preview" src="/?preview=1" style={{ width: device === 'mobile' ? 390 : 1280, height: `${100 / scale}%`, border: 0, transform: `scale(${scale})`, transformOrigin: 'top left' }} />
        </div>
      </div>
      <p className="text-center text-[9px] text-on-surface-variant mt-2 uppercase tracking-widest">Shows your unpublished changes</p>
    </aside>
    </div>
  )
}
