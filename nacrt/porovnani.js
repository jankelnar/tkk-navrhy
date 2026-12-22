const range = document.querySelector('.compare input')
function compare() {
  const {left, right} = range.dataset
  range.parentElement.style.setProperty('--cut', range.value + '%')
  range.setAttribute('aria-valuetext', left + ' ' + range.value + ' %, ' + right + ' ' + (100 - range.value) + ' %')
}
range.addEventListener('input', compare)
compare()
