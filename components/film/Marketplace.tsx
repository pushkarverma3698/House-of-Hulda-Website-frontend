'use client'

import { useState } from 'react'
import { CloseButton, Dialog } from '@/components/ui/Dialog'
import { whatsappLink } from '@/lib/site-config'
import Image from 'next/image'

const PRODUCTS = [
  {
    id: 'shawl',
    name: 'Kullu Heritage Shawl',
    provenance: 'Hand-loomed in Rumsu · Pure Himalayan Wool',
    description: 'Woven on traditional handlooms using pure Himalayan wool. Each pattern tells a story of the valley passed down through generations of Rumsu weavers.',
    price: '₹4,500',
    image: '/images/artisan/shawl-loom.jpg'
  },
  {
    id: 'honey',
    name: 'Raw Forest Honey',
    provenance: 'Wild Alpine Flora · Cold Extracted',
    description: 'Harvested from high-altitude wild flora in the upper Parvati & Kullu forests. Cold-extracted, unheated, and completely unprocessed.',
    price: '₹850',
    image: '/images/artisan/honey-jar.jpg'
  },
  {
    id: 'deodar-artifact',
    name: 'Carved Deodar Box',
    provenance: 'Carved by Master Hemraj · Aged Cedar',
    description: 'Hand-carved from aged Deodar cedar wood without nails or screws. Emits a natural, calming woody fragrance that persists for decades.',
    price: '₹2,800',
    image: '/images/artisan/deodar-carving.jpg'
  }
]

export function Marketplace() {
  const [activeProduct, setActiveProduct] = useState<typeof PRODUCTS[0] | null>(null)

  return (
    <>
      <div data-line className="md:flex md:items-end md:justify-between">
        <h2 className="display-3">
          Made in <em>the valley.</em>
        </h2>
        <p className="lede hidden md:block">Take a piece of it home.</p>
      </div>
      <div
        data-line
        className="-mx-6 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 [scroll-padding-inline:1.5rem] [scrollbar-width:none] md:mx-0 md:mt-9 md:grid md:grid-cols-3 md:items-start md:gap-7 md:overflow-visible md:px-0"
      >
        {PRODUCTS.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => setActiveProduct(product)}
            className="group w-[66vw] max-w-[320px] shrink-0 snap-start text-left md:w-auto md:max-w-none"
          >
            <span className="relative block aspect-[5/4] overflow-hidden rounded-lg bg-ink md:aspect-[1/1] md:max-h-[calc(var(--screen)*0.44)] md:w-full">
              <Image
                src={product.image}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 66vw"
                className="object-cover transition-transform duration-1000 ease-exhale group-hover:scale-[1.04]"
              />
            </span>
            <span className="mt-3 flex items-baseline justify-between gap-3">
              <span className="font-display text-[1.45rem] leading-tight tracking-[-0.01em] text-cream md:text-[1.7rem]">
                {product.name}
              </span>
              <span className="text-[15px] font-semibold tabular-nums text-amber-300">{product.price}</span>
            </span>
            <span className="mt-0.5 block text-[14px] text-cream/70">{product.provenance.split(' · ')[0]}</span>
          </button>
        ))}
      </div>

      {activeProduct && (
        <Dialog label={activeProduct.name} kind="sheet" onClosed={() => setActiveProduct(null)}>
          {(close) => (
            <>
              <div className="sheet-body">
                <div className="relative aspect-[4/3] w-full bg-ink md:aspect-square">
                  <Image src={activeProduct.image} alt="" fill sizes="(min-width: 768px) 30rem, 100vw" className="object-cover" />
                  <CloseButton onClick={close} className="!absolute right-4 top-4" />
                </div>
                <div className="px-6 pb-8 pt-6 md:px-10 md:pt-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-[2.1rem] leading-none tracking-[-0.02em] text-cream">{activeProduct.name}</h2>
                    <p className="text-lg font-semibold tabular-nums text-amber-300">{activeProduct.price}</p>
                  </div>
                  <p className="mt-3 text-[15px] text-amber-200/90">{activeProduct.provenance}</p>
                  <p className="mt-5 text-[1.0625rem] leading-relaxed text-cream/85">{activeProduct.description}</p>
                  <p className="mt-5 text-[15px] text-cream/65">Sent from Rumsu. 3 to 5 days across India.</p>
                </div>
              </div>
              <div className="sheet-foot">
                <a
                  href={whatsappLink(
                    `Hi, I'm interested in purchasing the ${activeProduct.name} (${activeProduct.price}) from the House of Hulda marketplace.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-lamp w-full"
                >
                  Order on WhatsApp
                </a>
              </div>
            </>
          )}
        </Dialog>
      )}
    </>
  )
}
