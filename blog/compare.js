const selector = document.querySelector('figure select');
const plots = document.querySelectorAll('.plot');
function compare() {
  plots.forEach((plot, index) => {
    plot.hidden = selector.value !== 'all' && selector.selectedIndex !== index;
  });
}
selector.addEventListener('change', compare);
selector.parentElement.hidden = false;
compare();
