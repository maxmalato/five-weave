// Primeiro: complementos para navegadores de Smart TV antigos.
import './polyfills.ts'
import { mount } from 'svelte'
import App from './App.svelte'
import './app.css'
import { resolveLocale } from './lib/locale.ts'

const locale = resolveLocale(navigator)
document.documentElement.lang = locale

const target = document.getElementById('app')
if (target === null) throw new Error('Elemento #app não encontrado no index.html')

mount(App, { target, props: { locale } })
