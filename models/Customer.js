const mongoose=require('mongoose');
module.exports=mongoose.model('Customer',new mongoose.Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},phone:{type:String,required:true},address:{type:String,default:''},createdAt:{type:Date,default:Date.now}}));
