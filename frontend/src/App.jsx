import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

const sampleFood = [
  ["Masala Dosa","Breakfast",50,"Crispy dosa with sambar and chutney","🥞"],
  ["Idli","Breakfast",35,"Soft steamed idlis","🍚"],
  ["Veg Fried Rice","Lunch",80,"Fried rice with vegetables","🍛"],
  ["Chicken Rice","Lunch",120,"Delicious chicken fried rice","🍗"],
  ["Veg Noodles","Lunch",70,"Hakka noodles with vegetables","🍜"],
  ["Samosa","Snacks",20,"Crispy spicy samosa","🥟"],
  ["Veg Puff","Snacks",25,"Flaky vegetable puff","🥐"],
  ["French Fries","Snacks",60,"Crispy golden fries","🍟"],
  ["Tea","Drinks",15,"Hot refreshing tea","☕"],
  ["Coffee","Drinks",25,"Hot filter coffee","☕"],
  ["Fresh Lime Juice","Drinks",30,"Fresh lime juice","🍋"],
  ["Milkshake","Drinks",60,"Cold creamy milkshake","🥤"]
];

function App() {
  const [food,setFood]=useState([]);
  const [cart,setCart]=useState([]);
  const [user,setUser]=useState(JSON.parse(localStorage.getItem("user"))||null);
  const [token,setToken]=useState(localStorage.getItem("token")||"");
  const [search,setSearch]=useState("");
  const [category,setCategory]=useState("All");
  const [login,setLogin]=useState(false);
  const [register,setRegister]=useState(false);
  const [cartOpen,setCartOpen]=useState(false);
  const [orders,setOrders]=useState([]);
  const [ordersOpen,setOrdersOpen]=useState(false);
  const [form,setForm]=useState({name:"",email:"",password:""});

  useEffect(()=>{ loadFood(); },[]);

  async function loadFood(){
    try{
      const r=await fetch(`${API}/food`);
      const d=await r.json();
      setFood(d.length?d:[]);
    }catch{ setFood([]); }
  }

  const categories=["All","Breakfast","Lunch","Snacks","Drinks"];
  const shown=food.filter(x=>(category==="All"||x.category===category)&&x.name.toLowerCase().includes(search.toLowerCase()));
  const total=cart.reduce((s,x)=>s+x.price*x.quantity,0);
  const count=cart.reduce((s,x)=>s+x.quantity,0);

  function add(x){
    setCart(c=>{
      const old=c.find(i=>i._id===x._id);
      return old?c.map(i=>i._id===x._id?{...i,quantity:i.quantity+1}:i):[...c,{...x,quantity:1}];
    });
  }

  function change(id,n){
    setCart(c=>c.map(x=>x._id===id?{...x,quantity:x.quantity+n}:x).filter(x=>x.quantity>0));
  }

  async function submitAuth(e,type){
    e.preventDefault();
    const endpoint=type==="login"?"/auth/login":"/auth/register";
    try{
      const r=await fetch(API+endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const d=await r.json();
      if(!r.ok)return alert(d.message);
      if(type==="login"){
        localStorage.setItem("token",d.token);
        localStorage.setItem("user",JSON.stringify(d.user));
        setToken(d.token);setUser(d.user);setLogin(false);
      }else{
        alert("Registration successful. Please login.");
        setRegister(false);setLogin(true);
      }
      setForm({name:"",email:"",password:""});
    }catch{alert("Backend server is not running.");}
  }

  function logout(){
    localStorage.clear();setToken("");setUser(null);setOrders([]);
  }

  async function placeOrder(){
    if(!token){setCartOpen(false);setLogin(true);return;}
    const items=cart.map(x=>({food:x._id,name:x.name,price:x.price,quantity:x.quantity}));
    const r=await fetch(`${API}/orders`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({items,totalAmount:total,paymentMethod:"Cash"})});
    const d=await r.json();
    if(!r.ok)return alert(d.message);
    setCart([]);setCartOpen(false);alert("Order placed successfully!");
  }

  async function myOrders(){
    if(!token)return setLogin(true);
    const r=await fetch(`${API}/orders/my-orders`,{headers:{Authorization:`Bearer ${token}`}});
    setOrders(await r.json());setOrdersOpen(true);
  }

  return <div className="app">
    <nav>
      <h2 onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>🍴 CampusBite</h2>
      <div>
        <button onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>Home</button>
        <button onClick={()=>document.getElementById("menu").scrollIntoView({behavior:"smooth"})}>Menu</button>
        {user&&<button onClick={myOrders}>My Orders</button>}
        {user?<button onClick={logout}>Logout</button>:<button onClick={()=>setLogin(true)}>Login</button>}
        <button className="cart" onClick={()=>setCartOpen(true)}>🛒 Cart ({count})</button>
      </div>
    </nav>

    <header>
      <div><small>🎓 MADE FOR STUDENTS</small><h1>Your Campus.<br/><span>Your Food.</span></h1><p>Order your favourite canteen food online. Skip the queue and enjoy your meal!</p><button className="primary" onClick={()=>document.getElementById("menu").scrollIntoView({behavior:"smooth"})}>Order Now →</button></div>
      <div className="heroEmoji">🍔</div>
    </header>

    <main id="menu">
      <div className="titleRow"><div><small>OUR MENU</small><h2>What are you craving?</h2></div><input placeholder="🔍 Search food..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="cats">{categories.map(c=><button className={category===c?"active":""} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div>
      <div className="grid">{shown.map(x=><article key={x._id}><div className="foodPic">{x.image||"🍽️"}</div><small>{x.category}</small><h3>{x.name}</h3><p>{x.description}</p><div className="bottom"><b>₹{x.price}</b><button onClick={()=>add(x)}>+ Add</button></div></article>)}</div>
      {!shown.length&&<p className="empty">No food items found. Add food from the admin panel/database.</p>}
    </main>

    <footer>🍴 CampusBite — College Canteen Ordering App</footer>

    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside onClick={e=>e.stopPropagation()}><div className="modalHead"><h2>🛒 Your Cart</h2><button onClick={()=>setCartOpen(false)}>✕</button></div>{!cart.length?<div className="empty">Your cart is empty.</div>:<>{cart.map(x=><div className="cartItem" key={x._id}><span>{x.image||"🍽️"} {x.name}</span><div><button onClick={()=>change(x._id,-1)}>−</button> {x.quantity} <button onClick={()=>change(x._id,1)}>+</button></div><b>₹{x.price*x.quantity}</b></div>)}<hr/><h2>Total: ₹{total}</h2><button className="primary full" onClick={placeOrder}>Place Order</button></>}</aside></div>}

    {(login||register)&&<div className="overlay"><form className="auth" onSubmit={e=>submitAuth(e,login?"login":"register")}><button type="button" className="close" onClick={()=>{setLogin(false);setRegister(false)}}>✕</button><h2>{login?"Login":"Create Account"}</h2>{register&&<input placeholder="Name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>}<input type="email" placeholder="Email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input type="password" placeholder="Password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button className="primary full">{login?"Login":"Register"}</button><p onClick={()=>{setLogin(!login);setRegister(!register)}} className="switch">{login?"Create new account":"Already have an account? Login"}</p></form></div>}

    {ordersOpen&&<div className="overlay" onClick={()=>setOrdersOpen(false)}><aside onClick={e=>e.stopPropagation()}><div className="modalHead"><h2>📋 My Orders</h2><button onClick={()=>setOrdersOpen(false)}>✕</button></div>{orders.map(o=><div className="order" key={o._id}><b>Order #{o._id.slice(-6)}</b><span>{new Date(o.createdAt).toLocaleString()}</span><span>Status: <strong>{o.status}</strong></span><span>Total: ₹{o.totalAmount}</span></div>)}</aside></div>}
  </div>
}

export default App;
