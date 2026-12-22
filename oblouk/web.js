const menu = document.querySelector('.menu')
const services = document.querySelector('nav details')
function collapse() {
  menu.setAttribute('aria-expanded', 'false')
  services.open = false
}
menu.onclick = () => {
  if (menu.getAttribute('aria-expanded') === 'true') collapse()
  else menu.setAttribute('aria-expanded', 'true')
}
document.addEventListener('click', event => {
  if (!event.target.closest('details')) services.open = false
  if (event.target.closest('a') || !event.target.closest('nav, .menu')) collapse()
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav, .menu')) collapse()
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (services.open) {
    services.open = false
    services.querySelector('summary').focus()
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    collapse()
    menu.focus()
  }
})

const catalog = document.querySelector('.catalog')
if (catalog) {
  const links = [...catalog.querySelectorAll('.filters a')]
  const cards = [...catalog.querySelectorAll('.work')]
  for (const card of cards) card.dataset.label = card.querySelector('span').textContent
  function filter() {
    if (location.hash === '#kontakt' || location.hash === '#obsah') return
    const news = location.hash === '#aktuality'
    const active = links.find(a => a.hash === location.hash) || links[0]
    catalog.querySelector('h1').textContent = news ? 'Aktuality' : 'Zakázky'
    for (const a of links) {
      if (!news && a === active) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    }
    for (const card of cards) {
      card.hidden = news ? !card.dataset.date.startsWith('2026')
        : active !== links[0] && !card.dataset.category.split(' ').includes(active.hash.slice(1))
      card.style.order = news ? -Number(card.dataset.date) : ''
      card.querySelector('span').textContent = news ? card.dataset.published : card.dataset.label
    }
    const count = cards.filter(card => !card.hidden).length
    catalog.querySelector('[role=status]').textContent = 'Počet zakázek: ' + count
  }
  filter()
  window.addEventListener('hashchange', () => {
    filter()
    if (location.hash === '#aktuality') window.scrollTo(0, 0)
  })
}

const slug = new URLSearchParams(location.search).get('projekt')
const template = document.getElementById(slug + '-detail')
if (template) {
  document.querySelector('article').replaceWith(template.content)
  document.title = document.querySelector('h1').textContent + ' | Truhlářství TKK'
  document.querySelector('meta[name=description]').content = document.querySelector('article p').textContent
}

const dialog = document.querySelector('dialog[aria-labelledby="form-title"]')
const form = dialog.querySelector('form')
const result = form.nextElementSibling
document.addEventListener('click', event => {
  const button = event.target.closest('.ask')
  if (!button) return
  form.hidden = false
  result.hidden = true
  form.reset()
  const message = form.querySelector('textarea')
  if (button.closest('article')) message.value = 'Zaujala mě zakázka „' + document.querySelector('h1').textContent + '“. '
  if (button.closest('.repair, .split:not(#postup)')) message.value = 'Potřebuji opravit '
  dialog.showModal()
  message.focus()
})
dialog.querySelector('.close').onclick = result.querySelector('button').onclick = () => dialog.close()
form.onsubmit = event => {
  event.preventDefault()
  form.hidden = true
  result.hidden = false
  result.querySelector('button').focus()
}

const photo = document.querySelector('.photo')
if (photo) {
  photo.onclick = () => photo.close()
  photo.onclose = () => photo.querySelector('img')?.remove()
  for (const link of document.querySelectorAll('.enlarge')) {
    link.onclick = event => {
      event.preventDefault()
      photo.append(link.querySelector('img').cloneNode())
      photo.showModal()
    }
  }
}
