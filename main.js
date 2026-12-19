let cart = document.querySelector('.card')
let order_bar = document.querySelector('.order-bar')
let final_price = document.querySelector('.final-price')
let num = document.querySelector('.num')
console.log(cart ,order_bar ,final_price ,num);

cart.onclick = function () {
    order_bar.style.display = 'flex'
    console.log(true);
    
}
