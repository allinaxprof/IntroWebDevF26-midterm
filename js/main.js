//y2k pastels for the accent color
const ACCENT_COLORS = ['#b8a4f0', '#98acf0', '#7cb8e8', '#e898c4', '#c49cf0']

//pick a random accent color
function randomAccent() {
  const color = ACCENT_COLORS[Math.floor(Math.random() * ACCENT_COLORS.length)]
  document.documentElement.style.setProperty('--accent-color', color)
}

randomAccent() //right away so the page doesn't flash the old color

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

//NEW pictures in the navbar dropdowns, from isNew
function showNew() {
  document.querySelectorAll('.dropdown-new').forEach(function (box) {
    const gender = box.dataset.gender
    const newItems = products.filter(function (product) {
      return product.isNew && product.gender.includes(gender)
    })

    box.innerHTML += newItems.map(function (product) {
      return '<a href="./product.html?id=' + product.id + '"><img src="./' + product.image + '" alt="New ' + product.name.toLowerCase() + '" /></a>'
    }).join('')
  })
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
  animateCards()
}

//cards fly up when you scroll to them
function animateCards() {
  gsap.registerPlugin(ScrollTrigger)

  //the <a> around each card, so it doesn't fight the .thumb hover
  gsap.utils.toArray('#product-list > a').forEach(function (card) {
    gsap.from(card, {
      y: 150,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%', //when the card's top hits 90% down the screen
        toggleActions: 'play none none reverse' //goes back down when you scroll up past it
      }
    })
  })
}

//fill product.html from ?id= in the address
function showProduct() {
  const page = document.getElementById('product-page')
  if (!page) return //only product.html

  const id = new URLSearchParams(window.location.search).get('id')
  const product = products.find(function (item) {
    return item.id === id
  })

  //no id or wrong id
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

  //sizes, second one starts selected
  document.getElementById('product-sizes').innerHTML = product.sizes.map(function (size, i) {
    const active = i === 1 ? ' class="active"' : ''
    return '<a href="#"' + active + ' onclick="selectSize(this)">' + size + '</a>'
  }).join(' ')
}

//cart: array of { id, size, quantity }
const CART_KEY = 'imbrokeCart'

//read cart from localStorage
function getCart() {
  const raw = localStorage.getItem(CART_KEY)

  if (raw) {
    return JSON.parse(raw)
  }
  return [] //nothing saved yet
}

//save cart and update navbar number
function saveCart(cart) {
  if (cart.length === 0) {
    localStorage.removeItem(CART_KEY) //empty cart, clear the save
  } else {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }
  updateCartCount()
}

//sale price if on sale
function unitPrice(product) {
  return product.salePrice === null ? product.price : product.salePrice
}

//find product by id
function findProduct(id) {
  return products.find(function (item) {
    return item.id === id
  })
}

//add this page's product in the selected size
function addToCart() {
  const id = new URLSearchParams(window.location.search).get('id')
  const size = document.querySelector('.sizes .active').textContent
  const cart = getCart()

  //same item and size, add one instead of a new line
  const existing = cart.find(function (item) {
    return item.id === id && item.size === size
  })
  if (existing) {
    existing.quantity = existing.quantity + 1
  } else {
    cart.push({ id: id, size: size, quantity: 1 })
  }

  saveCart(cart)
  document.getElementById('added-message').textContent = 'Added to cart! (Size ' + size + ')'
}

//add, then go to cart
function buyNow() {
  addToCart()
  window.location.href = './cart.html'
}

//number next to My Cart
function updateCartCount() {
  const count = getCart().reduce(function (total, item) {
    return total + item.quantity
  }, 0)

  const bubble = document.getElementById('cart-count')
  if (!bubble) return
  bubble.textContent = count
  bubble.hidden = count === 0 //hide when empty
}

//+1 or -1, 0 removes it
function changeQuantity(index, change) {
  const cart = getCart()
  cart[index].quantity = cart[index].quantity + change
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1)
  }
  saveCart(cart)
  showCart()
}

//remove one line
function removeFromCart(index) {
  const cart = getCart()
  cart.splice(index, 1)
  saveCart(cart)
  showCart()
}

//build cart.html from localStorage
function showCart() {
  const list = document.getElementById('cart-items')
  if (!list) return //only cart.html

  const cart = getCart()

  if (cart.length === 0) {
    list.innerHTML = '<p class="cart-empty">Your cart is empty. Your wallet says thank you.</p>' +
      '<p class="cart-empty"><a href="./index.html">Go spend some money</a></p>'
    return
  }

  let total = 0
  let html = ''

  cart.forEach(function (item, index) {
    const product = findProduct(item.id)
    if (!product) return //not in the list anymore

    const lineTotal = unitPrice(product) * item.quantity
    total = total + lineTotal

    html += '<div class="cart-item">' +
      '<a href="./product.html?id=' + product.id + '"><img src="./' + product.image + '" alt="' + product.alt + '" /></a>' +
      '<div>' +
        '<h3>' + product.name + '</h3>' +
        '<p>Size: ' + item.size + '</p>' +
        '<p class="qty">Qty: ' +
          '<button class="qty-btn" type="button" onclick="changeQuantity(' + index + ', -1)" aria-label="One less">&minus;</button> ' +
          item.quantity +
          ' <button class="qty-btn" type="button" onclick="changeQuantity(' + index + ', 1)" aria-label="One more">+</button>' +
        '</p>' +
        '<button class="remove-btn" type="button" onclick="removeFromCart(' + index + ')">Remove</button>' +
      '</div>' +
      '<p class="price">' + formatPrice(lineTotal) + '</p>' +
    '</div>'
  })

  html += '<p class="cart-total">Total: <strong>' + formatPrice(total) + '</strong></p>'
  list.innerHTML = html
}

//build the product list after page has loaded
document.addEventListener('DOMContentLoaded', showProducts)
//fill in the product page after it has loaded
document.addEventListener('DOMContentLoaded', showProduct)
//navbar NEW pictures on every page
document.addEventListener('DOMContentLoaded', showNew)
//navbar cart number on every page
document.addEventListener('DOMContentLoaded', updateCartCount)
//build cart page
document.addEventListener('DOMContentLoaded', showCart)
