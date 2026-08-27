require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Food = require("./models/Food");
const User = require("./models/User");

const foods = [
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

(async()=>{
  await mongoose.connect(process.env.MONGO_URI);
  await Food.deleteMany({});
  await Food.insertMany(foods.map(x=>({name:x[0],category:x[1],price:x[2],description:x[3],image:x[4]})));

  const password=await bcrypt.hash("admin123",10);
  await User.findOneAndUpdate(
    {email:"admin@canteen.com"},
    {name:"Canteen Admin",email:"admin@canteen.com",password,role:"admin"},
    {upsert:true,new:true}
  );

  console.log("Seed complete.");
  console.log("Admin login: admin@canteen.com / admin123");
  process.exit();
})().catch(e=>{console.error(e);process.exit(1)});
