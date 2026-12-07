// Run: node --test src/mock/products.test.js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { PRODUCTS, LOOKS } from './products.js'

test('every product has its photos and a unique link', () => {
  for (const src of PRODUCTS.flatMap(p => p.images)) assert.ok(existsSync('public' + src), src)
  assert.equal(new Set(PRODUCTS.map(p => p.slug)).size, PRODUCTS.length)
})

test('no category in the menu or home page is empty', () => {
  for (const tag of ['shirts', 't-shirts', 'trousers', 'jackets', 'shoes', 'accessories', 'solid', 'printed', 'stripes', 'linen', 'check', 'formal', 'denim', 'perfume']) {
    assert.ok(PRODUCTS.some(p => p.tags.includes(tag) || p.category === tag), tag)
  }
})

test('every outfit item exists', () => {
  for (const slug of LOOKS.flatMap(l => l.slugs)) assert.ok(PRODUCTS.some(p => p.slug === slug), slug)
})

test('every outfit has a description for its book page', () => {
  for (const look of LOOKS) assert.ok(look.text?.length > 20, look.name)
})
