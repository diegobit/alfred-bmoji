'use strict'

const test = require('node:test')
const assert = require('node:assert')
const { foldText, toPhrase, extractTokens } = require('../lib/normalize')
const { enVariants, itVariants } = require('../lib/inflect')

test('foldText strips accents, lowercases, and folds punctuation', () => {
  assert.equal(foldText('Felicità'), 'felicita')
  assert.equal(foldText('CAFFÈ'), 'caffe')
  assert.equal(foldText('cafe\u0301'), 'cafe')
  assert.equal(foldText('d\u2019accordo'), "d'accordo")
  assert.equal(foldText('Straße'), 'strasse')
})

test('toPhrase normalizes punctuation while preserving negative numbers', () => {
  assert.equal(toPhrase('bandiera: Italia'), 'bandiera italia')
  assert.equal(toPhrase('hear-no-evil monkey'), 'hear no evil monkey')
  assert.equal(toPhrase('-1'), '-1')
})

test('extractTokens keeps slugs, apostrophes, and parts', () => {
  assert.deepStrictEqual(
    new Set(extractTokens('hear_no_evil')),
    new Set(['hear_no_evil', 'hear', 'no', 'evil'])
  )
  assert.deepStrictEqual(
    new Set(extractTokens('d\u2019accordo')),
    new Set(["d'accordo", 'accordo', 'daccordo'])
  )
})

test('enVariants generates singular and plural forms', () => {
  assert.ok(enVariants('heart').includes('hearts'))
  assert.ok(enVariants('hearts').includes('heart'))
  assert.ok(enVariants('baby').includes('babies'))
  assert.ok(enVariants('babies').includes('baby'))
  assert.ok(enVariants('fly').includes('flies'))
  assert.ok(enVariants('flies').includes('fly'))
  assert.ok(enVariants('child').includes('children'))
  assert.ok(enVariants('children').includes('child'))
  assert.ok(enVariants('leaf').includes('leaves'))
  assert.ok(enVariants('box').includes('boxes'))
  assert.ok(!enVariants('gas').includes('ga'))
  assert.ok(!enVariants('bus').includes('bu'))
})

test('itVariants generates singular and plural forms', () => {
  assert.ok(itVariants('gatto').includes('gatti'))
  assert.ok(itVariants('cane').includes('cani'))
  assert.ok(itVariants('cani').includes('cane'))
  assert.ok(itVariants('stella').includes('stelle'))
  assert.ok(itVariants('stelle').includes('stella'))
  assert.ok(itVariants('fuoco').includes('fuochi'))
  assert.ok(itVariants('uomo').includes('uomini'))
  assert.ok(itVariants('dito').includes('dita'))
  assert.ok(itVariants('mano').includes('mani'))
  assert.ok(itVariants('occhio').includes('occhi'))
  assert.deepStrictEqual(itVariants('citta'), [])
})
