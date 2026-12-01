import { messages } from '@five-weave/content'
import { mount } from 'svelte'
import App from './App.svelte'
import { resolveLocale } from './lib/locale.ts'

const locale = resolveLocale(navigator)
document.documentElement.lang = locale
document.title = messages[locale].appName

const target = document.getElementById('app')
if (target === null) throw new Error('Elemento #app não encontrado no index.html')

mount(App, { target, props: { locale } })
