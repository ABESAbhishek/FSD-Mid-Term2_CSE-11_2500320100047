const express=require('express');const {db,fail,validId,customerFields}=require('../config/memoryStore');const router=express.Router();
router.get('/',(q,s)=>s.json(db.customers));
router.post('/',(q,s,n)=>{try{const x=customerFields(q.body||{});db.customers.push(x);s.status(201).json(x)}catch(e){n(e)}});
router.get('/:id',(q,s,n)=>{if(!validId(q.params.id))return n(fail(400,'Invalid customer ID'));const x=db.customers.find(c=>c.id===q.params.id);if(!x)return n(fail(404,'Customer not found'));s.json(x)});
router.put('/:id',(q,s,n)=>{try{if(!validId(q.params.id))throw fail(400,'Invalid customer ID');const i=db.customers.findIndex(c=>c.id===q.params.id);if(i<0)throw fail(404,'Customer not found');db.customers[i]=customerFields(q.body||{},db.customers[i]);s.json(db.customers[i])}catch(e){n(e)}});
router.delete('/:id',(q,s,n)=>{if(!validId(q.params.id))return n(fail(400,'Invalid customer ID'));const i=db.customers.findIndex(c=>c.id===q.params.id);if(i<0)return n(fail(404,'Customer not found'));db.customers.splice(i,1);db.bookings=db.bookings.filter(b=>b.customerId!==q.params.id);s.json({message:'Customer deleted'})});module.exports=router;
