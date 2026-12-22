import mongoose from 'mongoose';
const {Schema,model}=mongoose, str={type:String,trim:true,maxlength:2000}, req={...str,required:true}, num={type:Number,required:true,min:0};
export const User=model('User',new Schema({name:req,email:{...req,unique:true,lowercase:true},phone:str,password:{type:String,required:true},role:{type:String,default:'customer'}},{timestamps:true}));
export const Trip=model('Trip',new Schema({title:req,destination:req,image:str,price:num,seats:num,startDate:{type:Date,required:true},endDate:{type:Date,required:true},itinerary:[String],inclusions:[String],exclusions:[String],hotel:str,transport:str,instructions:str,emergency:str,published:{type:Boolean,default:false}},{timestamps:true}));
export const Booking=model('Booking',new Schema({user:{type:Schema.Types.ObjectId,ref:'User'},trip:{type:Schema.Types.ObjectId,ref:'Trip'},invoiceNo:String,
travellers:[{name:req,age:{type:Number,required:true,min:1,max:100},gender:req}],emergencyName:req,emergencyPhone:{...req,match:/^[+\d\s-]{8,15}$/},total:num,
status:{type:String,enum:['confirmed','cancelled'],default:'confirmed'},payments:[{amount:num,method:str,reference:str,at:{type:Date,default:Date.now}}]},{timestamps:true,optimisticConcurrency:true}));
export const Enquiry=model('Enquiry',new Schema({name:req,phone:req,message:req,status:{type:String,enum:['new','contacted','converted','lost'],default:'new'}},{timestamps:true}));
