function getCart(){return JSON.parse(localStorage.getItem('cart')||'[]');}
function saveCart(c){localStorage.setItem('cart',JSON.stringify(c));updateCartCount();}
function clearCart(){localStorage.removeItem('cart');updateCartCount();}
function updateCartCount(){const n=getCart().reduce((a,b)=>a+(b.qty||1),0);const el=document.getElementById('cart-count'); if(el) el.textContent=n;}
function addToCart(id){const qtyEl=document.getElementById('qty-'+id);const qty=parseInt(qtyEl && qtyEl.value || '1',10);const c=getCart();const ex=c.find(i=>i.id===id); if(ex) ex.qty+=qty; else c.push({id,qty}); saveCart(c); alert('Added to cart');}
function renderCart(id){const c=getCart(); if(c.length===0){document.getElementById(id).innerHTML='<p>Your cart is empty.</p>'; return;} let h='<table><thead><tr><th>Item ID</th><th>Qty</th></tr></thead><tbody>'; for(const i of c) h+=`<tr><td>${i.id}</td><td>${i.qty}</td></tr>`; h+='</tbody></table>'; document.getElementById(id).innerHTML=h;}
updateCartCount();
