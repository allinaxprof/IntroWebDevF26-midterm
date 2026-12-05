// show/hide the navbar links on phones when the hamburger is clicked
function toggleShow() {
  // open class makes the header fill the screen
  document.querySelector('header').classList.toggle('open')
  document.getElementById('menu').classList.toggle('show')
  document.getElementById('account').classList.toggle('show')
  document.getElementById('mobile-links').classList.toggle('show')
}

// move the active class to the size that was clicked
function selectSize(size) {
  document.querySelector('.sizes .active').classList.remove('active')
  size.classList.add('active')
}

//number to price
function formatPrice(price) {
  return '$' + price.toFixed(2)
}

//percent off from regular price and sale price
function percentOff(product) {
  return Math.round((1 - product.salePrice / product.price) * 100)
}

//price line for card: just the price or crossed out with sale price and % off
function priceHTML(product) {
  if (product.salePrice === null) {
    return formatPrice(product.price)
  }
  return '<s class="old-price">' + formatPrice(product.price) + '</s> ' +
    '<span class="sale-price">' + formatPrice(product.salePrice) + '</span> ' +
    '<span class="discount">' + percentOff(product) + '% OFF</span>'
}

//build product card from product object
function productCard(product) {
  return '<a href="./product.html?id=' + product.id + '"><div class="thumb">' +
    '<img src="./' + product.image + '" alt="' + product.alt + '" />' +
    '<p>' + product.name + '<br />' + priceHTML(product) + '<br />Sizes: ' + product.sizes.join(' ') + '</p>' +
    '</div></a>'
}

//fill the product container on a category page
function showProducts() {
  const container = document.getElementById('product-list')
  
  if (!container) return //pages w/o product lists

  const gender = container.dataset.gender
  const piece = container.dataset.piece
  const style = container.dataset.style
  const saleOnly = container.dataset.sale === 'true'

  const shown = products.filter(function (product) {
    if (gender && !product.gender.includes(gender)) return false
    if (piece && product.piece !== piece) return false
    if (style && !product.style.includes(style)) return false
    if (saleOnly && product.salePrice === null) return false
    return true
  })

  container.innerHTML = shown.map(productCard).join('')
}

//fill in product.html with the product whose id is in the address, like product.html?id=red-shirt
function showProduct() {
  const page = document.getElementById('product-page')
  // only product.html has this, other pages skip it
  if (!page) return

  const id = new URLSearchParams(window.location.search).get('id')
  const product = products.find(function (item) {
    return item.id === id
  })

  //no id, or an id that isn't in the list
  if (!product) {
    page.innerHTML = '<article><h2>Product not found</h2>' +
      '<p>This item doesn\'t exist. Maybe you already spent all your money on it.</p>' +
      '<p><a href="./index.html">Back to the home page</a></p></article>'
    return
  }

  document.title = product.name + ' | IMBROKE'

  const image = document.getElementById('product-image')
  image.src = './' + product.image
  image.alt = product.alt

  //fill with actual info
  document.getElementById('product-name').textContent = product.name
  document.getElementById('product-price').innerHTML = priceHTML(product)
  document.getElementById('product-description').textContent = product.description
  document.getElementById('product-care').textContent = 'Care instructions: ' + product.care

  //one link per size, the second size starts selected
  document.getElementById('product-sizes').innerHTML = product.sizes.map(function (size, i) {
    const active = i === 1 ? ' class="active"' : ''
    return '<a href="#"' + active + ' onclick="selectSize(this)">' + size + '</a>'
  }).join(' ')
}

//build the product list after page has loaded
document.addEventListener('DOMContentLoaded', showProducts)
//fill in the product page after it has loaded
document.addEventListener('DOMContentLoaded', showProduct)
