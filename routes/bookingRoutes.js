const express=require('express');const {db,fail,validId,bookingFields,bookingView}=require('../config/memoryStore');const router=express.Router();
router.get('/',(q,s)=>s.json(db.bookings.map(bookingView)));
router.post('/',(q,s,n)=>{try{const b=bookingFields(q.body||{});db.bookings.push(b);s.status(201).json(bookingView(b))}catch(e){n(e)}});
router.get('/customer/:customerId',(q,s,n)=>{const id=q.params.customerId;if(!validId(id))return n(fail(400,'Invalid customer ID'));if(!db.customers.some(c=>c.id===id))return n(fail(404,'Customer not found'));s.json(db.bookings.filter(b=>b.customerId===id).map(bookingView))});
router.put('/:id/cancel',(q,s,n)=>{if(!validId(q.params.id))return n(fail(400,'Invalid booking ID'));const b=db.bookings.find(x=>x.id===q.params.id);if(!b)return n(fail(404,'Booking not found'));if(b.bookingStatus==='Cancelled')return n(fail(400,'Booking is already cancelled'));b.bookingStatus='Cancelled';s.json(bookingView(b))});
router.get('/:id',(q,s,n)=>{if(!validId(q.params.id))return n(fail(400,'Invalid booking ID'));const b=db.bookings.find(x=>x.id===q.params.id);if(!b)return n(fail(404,'Booking not found'));s.json(bookingView(b))});module.exports=router;
