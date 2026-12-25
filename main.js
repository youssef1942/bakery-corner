let carts = document.querySelectorAll('.cart')
let cards = document.querySelectorAll('.card')
let pro_name = document.querySelectorAll('.title')
let pro_price = document.querySelectorAll('.price')
let pro_img = document.querySelectorAll('.card img')
let order_bar = document.querySelector('.order-bar')
let final_price = document.querySelector('.final-price')
let num = document.querySelector('.num')

// console.log(carts ,cards ,pro_name ,pro_price ,pro_img ,order_bar ,final_price ,num);

let products = []
let pro_details = {}

for (let i = 0; i < carts.length; i++) {
carts[i].onclick = function () {
    
    order_bar.style.display = 'flex'
    pro_details.name = pro_name[i].textContent
    pro_details.price = pro_price[i].textContent
    pro_details.img = pro_img[i].src
    // console.log(pro_details);
    // console.log(products);

    products.unshift(pro_details)
    
    num.textContent = products.length
 let x = 0
    for(let i = 0 ; i < products.length ; i++){
        x += parseInt(products[i].price ) 
    }
    console.log(x);
    
}

}




