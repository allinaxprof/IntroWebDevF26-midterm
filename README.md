# Visit site: https://allinaxprof.github.io/IntroWebDevF26-midterm/

# Repo: https://github.com/allinaxprof/IntroWebDevF26-midterm

# Final Documentation: IMBROKE (continued from midterm)

For the final I'm continuing my midterm fake shopping site, **IMBROKE**. At the end of the midterm it looked finished,
but it was all static: every clothing item was hand-copied HTML on every page, the cart was three hard-coded items, and
the "Add to Cart" button did nothing. The final turns it into a working (fake) store.

## Where the midterm started

- 13 category pages (`womens.html`, `mens-tops.html`, `sale.html`, etc.) that each had their own copy of the product
  cards
- 20 product pages in a `products/` folder (plus a blank template) with the product info typed out by hand
- `cart.html` with three fake items and a fixed total
- `js/main.js` only had the mobile menu toggle and the size picker
- No Bootstrap. All styling is my own CSS (`css/style.css`) with Google Fonts (Limelight, IBM Plex Serif,
  Londrina Sketch) and a purple/unicorn pastel color scheme

## Process

### Step 1: One clothing list in JavaScript (`js/products.js`)

Instead of the products being typed into every page, there is now **one array of product objects**. I went through
all 20 product pages and copied each item's name, price, sizes, image, description and care instructions into an
object. Each one looks like this:

```js
{
  id: "red-shirt",
  name: "Red Shirt",
  price: 19.99,
  salePrice: null,              // a number if it's on sale
  gender: ["women", "men"],     // "women", "men", or both
  piece: "tops",                // tops, bottoms, or shoes
  style: ["casual"],            // casual, evening, or both
  sizes: ["S", "M", "L", "XL"],
  image: "img/redshirtsmall.png",
  alt: "Red shirt",
  description: "A classic red short-sleeve shirt in soft cotton...",
  care: "Machine wash cold with like colors. Tumble dry low.",
  isNew: false                  // the NEW picture in the navbar dropdown
}
```

To fill in `gender`, `piece` and `style`, I looked at which category pages each item was on. That turned up some
mistakes I had made by hand-copying cards during the midterm:

- I thought I had 21 products, but there were only 20. The 21st file was the blank template.
- The Purple Tank wasn't on either the Casual or the Evening page, so I made it casual.
- The Black Jeans were on Women's Evening and both men's style pages, but not Women's Casual. I tagged them as both
  casual and evening, so now they show up on all four.
- The main Women's and Men's pages were missing items that were on their own sub-pages (Black Shoes, Green Pants and
  Purple Tank). This is exactly the kind of mistake the list fixes, because every page now reads from the same place.

I added two fields that weren't in my proposal: `alt`, so the images keep their alt text, and `isNew`, for the
items in the navbar's NEW dropdowns (see Step 8).

### Step 2: Category pages built from the list

Each category page now has one empty container instead of the typed-out cards. The container says which products
belong on that page with `data-` attributes:

```html
<div class="container" id="product-list" data-gender="women" data-piece="tops"></div>
<div class="container" id="product-list" data-sale="true"></div>
```

`showProducts()` in `js/main.js` filters the list and builds a card for each product that matches (explained below).
The cards use the same HTML as the old ones, so the CSS didn't need to change.

The sale tags are calculated now too. `percentOff()` works out the % off from `price` and `salePrice`, and I checked
that all three sale items came out the same as the numbers I had typed in before (40%, 30% and 25%).

Result: the Women's page went from 14 items to 17 and Men's went from 10 to 13. The cards are now in the list's
alphabetical order instead of the order I typed them in.

### Step 3: One product page (`product.html`)

I replaced the 20 product pages with **one** `product.html` that reads the product id from the address, like
`product.html?id=red-shirt`. `showProduct()` finds that product in the list and fills in the image, name, price,
sizes, description, care instructions and even the browser tab title. If the id is missing or wrong, the page shows a
"Product not found" message ("Maybe you already spent all your money on it.") with a link back home.

I put `product.html` at the top level of the site instead of in `products/`, so it uses the same `./` paths and the
same navbar as every other page instead of `../`.

Then I changed every product link on the site (the cards, the home page, and the NEW pictures in the navbar on all
21 pages) to `product.html?id=...` and deleted the old `products/` folder.

### Step 4: Cart saved in `localStorage`

The cart is saved in the browser's `localStorage` under the name `imbrokeCart`. `localStorage` can only hold text, so
the cart (an array of `{ id, size, quantity }` objects) gets turned into text with `JSON.stringify()` when it's saved
and back into an array with `JSON.parse()` when it's read. Two small functions, `getCart()` and `saveCart()`, do this
so nothing else has to think about it. Like in class, `getCart()` checks that something was actually saved before
calling `JSON.parse()`, because on the first visit `getItem()` gives back `null`, and it uses an empty array then. When
the cart is emptied, `saveCart()` uses `removeItem()` to clear the save instead of saving an empty array.

The cart only saves each product's `id`, not the whole product. The cart page looks the real product up in the list
with `findProduct()` to get its name, picture and price, so the prices always come from `products.js`.

- **Add to Cart** on `product.html` reads the product id from the address and the size from whichever size is bold,
  then saves it. If that same item in that same size is already in the cart, the quantity goes up by one instead of
  adding a second line. Different sizes of the same item are separate lines. An "Added to cart! (Size L)" message
  shows under the buttons.
- **Buy Now** adds the item the same way and goes straight to the cart.
- **`cart.html`** is now built from `localStorage` by `showCart()` instead of the three typed-in items. Each line has
  the product's picture (linking back to its page), size, quantity with &minus; and + buttons, a Remove button, and the
  price for that line. Taking the quantity down to 0 removes the line. Sale items use the sale price.
- **The total** is added up from the cart instead of being typed in.
- **Empty cart**: "Your cart is empty. Your wallet says thank you." with a link to go spend some money.

### Step 5: Cart number in the navbar

Every page's navbar now has a little white bubble next to "My Cart" with the number of things in the cart (adding up
the quantities, so two of the same shirt counts as 2). `updateCartCount()` runs when each page loads, and `saveCart()`
calls it every time the cart changes, so the number goes up right away when you click Add to Cart, without
refreshing. The bubble is hidden when the cart is empty.

### Step 6: Random accent colors

Every time a page loads, the accent color (the navbar, footer, product cards, dropdown menus and picture borders) is
picked at random from a list of five y2k pastels: my original lavender, periwinkle, baby blue, pink and lilac.
`randomAccent()` picks one with `Math.random()` and sets the `--accent-color` CSS variable on the `<html>` tag with
`setProperty()`. Since all my CSS already used `var(--accent-color)` instead of typing the color, I didn't have to
change any CSS.

I picked the colors from a list instead of a fully random hex code so they always go with the main purple, and kept
them about as dark as the original lavender so the white navbar text is still readable. `main.js` is loaded in the
`<head>`, so `randomAccent()` runs right away instead of waiting for the page to load, and the page doesn't flash
lavender before switching.

I also changed the "Does clicking the button really bring you happiness?" popup so it only shows when you hover Buy
Now, not Add to Cart, because it was covering the "Added to cart!" message.

### Step 7: Cards fly up with GSAP ScrollTrigger

My proposal had a fake wallet as the last "if time" feature, but I decided to use GSAP from class instead. On every
category page, each product card flies up and fades in when you scroll down to it, and drops back down when you scroll
back up past it, so it flies in again next time. I added the GSAP and ScrollTrigger scripts to the 13 category pages
(the only pages with product cards). `animateCards()` in `main.js` gives each card a `gsap.from()` animation (starting
150px lower and invisible) with its own `scrollTrigger`, and `showProducts()` calls it right after building the cards,
because the cards don't exist before that.

I animate the `<a>` around each card instead of the `.thumb` itself. `.thumb` already has a CSS hover that grows the
card with `transform`, and GSAP also uses `transform` to move things, so animating `.thumb` would have broken the hover.


## Source code explanation: filtering the list with `data-` attributes

The part I found most interesting was getting **one function to work for all 13 category pages**. My first idea was
a different function call on each page, like `showProducts("women", "tops")`, but then the page's HTML and the
filter would be in two different places. Instead, each page's container describes itself, and the JavaScript just
reads it.

```js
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
```

How it works:

- **`if (!container) return`**: `main.js` loads on every page, including the home page and the cart, which don't
  have a product list. Without this line those pages would crash trying to read `.dataset` of `null`.
- **`dataset`**: any attribute that starts with `data-` shows up in `element.dataset` without the `data-` part, so
  `data-gender="women"` becomes `container.dataset.gender`, which is `"women"`. If a page doesn't have that
  attribute, it's `undefined`.
- **The filter**: `filter()` keeps a product when its function returns `true`. Each `if` checks one rule and throws
  the product out if it breaks it. The trick is the first half of each check, like `gender &&`: if the page didn't ask
  about gender, `gender` is `undefined`, the check is skipped, and every gender passes. That's why the same function
  works for "women + tops", "men + evening", and the sale page, which only has `data-sale` and so shows both genders.
- **`includes()` vs `===`**: `gender` and `style` are arrays because one item can be both (the Black Jeans are casual
  *and* evening), so those use `includes()`. `piece` is only ever one thing, so it's a plain `===`.
- **`data-sale` is a string**: everything in `dataset` is text, so `data-sale="true"` is the string `"true"`, not the
  boolean. Comparing it with `=== 'true'` turns it into a real `true`/`false`.
- **Building the cards**: `map(productCard)` turns each product object into a string of card HTML, `join('')` glues
  them together, and setting `innerHTML` puts all of them on the page at once.

The product page uses a similar idea. `new URLSearchParams(window.location.search).get('id')` reads the `?id=` part
of the address, and `products.find()` (like `filter()`, but it stops at the first match and returns one object)
gets that product.

## Other libraries

- **GSAP + ScrollTrigger** (loaded from jsdelivr) for the cards flying up on the category pages.
- Everything else is my own plain JavaScript: the product list, filtering, card building, URL reading, the cart, the
  cart count and the random colors. I ended up not needing jQuery.

## Issues I ran into

- **The cart on the first visit.** `localStorage.getItem()` gives back `null` when nothing has been saved yet, and
  `JSON.parse(null)` doesn't give back an array, so adding to the cart would crash. `getCart()` checks that something
  was saved before calling `JSON.parse()`, and starts with an empty array if not.
- **GSAP and my CSS hover both use `transform`.** The product cards already grow on hover with `transform: scale()`,
  and GSAP moves things with `transform` too, so animating the card itself would have broken the hover. I animate the
  `<a>` around each card instead, so GSAP and the hover each have their own element.

## What I learned

- Arrays of objects, `filter()`, `find()` and `map()`
- `data-` attributes and `element.dataset`
- Reading URL parameters with `URLSearchParams`
- Saving data in the browser with `localStorage`, and `JSON.stringify()` / `JSON.parse()` to turn arrays into text
  and back
- `reduce()` to add up the quantities for the cart number
- Changing CSS variables from JavaScript with `document.documentElement.style.setProperty()`
- GSAP `gsap.from()` tweens and the ScrollTrigger plugin
- Keeping data in one place: once the products were in one list, fixing a price or adding a product means changing
  one object instead of every page it's on
- Building HTML from JavaScript with strings and `innerHTML`, and why the cards still look the same (the JS makes the
  same HTML and classes my CSS already styled)

## Next steps

If I had more time:

- **Fake wallet**, the "if time" feature from my proposal: a random amount of fake money saved in `localStorage`, a
  working Place Order button that checks if you can afford the cart, and a "Download More Money" button
- **Sorting** on the category pages (price low to high, sale first) with `sort()`
- **Search**: a search box that filters the list by name, using the same `filter()` as the category pages

With more tools:

- Move the products into a `products.json` file and load it with `fetch()`, or from a real database, so adding a
  product doesn't mean editing JavaScript
- Real accounts, so the cart follows you to another browser instead of being saved only in this one
