const crypto = require('crypto');
const db = { rooms: [], customers: [], bookings: [] };
const id = () => crypto.randomBytes(12).toString('hex');
const fail = (status, message) => Object.assign(new Error(message), { statusCode: status });
const validId = value => /^[a-f\d]{24}$/i.test(value);
function roomFields(input, old) {
  const value = { roomNumber: String(input.roomNumber ?? old?.roomNumber ?? '').trim(), roomType: input.roomType ?? old?.roomType, pricePerNight: Number(input.pricePerNight ?? old?.pricePerNight), capacity: Number(input.capacity ?? old?.capacity), amenities: input.amenities ?? old?.amenities ?? [], status: input.status ?? old?.status ?? 'Available', createdAt: old?.createdAt || new Date() };
  if (!value.roomNumber || !['Single','Double','Deluxe'].includes(value.roomType) || !Number.isFinite(value.pricePerNight) || value.pricePerNight <= 0 || !Number.isInteger(value.capacity) || value.capacity <= 0 || !Array.isArray(value.amenities) || !value.amenities.every(x => typeof x === 'string') || !['Available','Maintenance'].includes(value.status)) throw fail(400,'Room fields are invalid or missing');
  if (db.rooms.some(x => x.roomNumber === value.roomNumber && x.id !== old?.id)) throw fail(409,'Room number already exists');
  return value;
}
function customerFields(input, old) {
  const value = { customerName: String(input.customerName ?? old?.customerName ?? '').trim(), email: String(input.email ?? old?.email ?? '').trim().toLowerCase(), phone: String(input.phone ?? old?.phone ?? '').trim(), address: String(input.address ?? old?.address ?? '').trim(), idProofType: input.idProofType ?? old?.idProofType, id: old?.id || id(), createdAt: old?.createdAt || new Date() };
  if (!value.customerName || !value.phone || !value.address || !value.email || !['Aadhaar','Passport','Driving Licence'].includes(value.idProofType)) throw fail(400,'Customer fields are invalid or missing');
  if (!/^\S+@\S+\.\S+$/.test(value.email)) throw fail(400,'Enter a valid email address');
  if (db.customers.some(x => x.email === value.email && x.id !== old?.id)) throw fail(409,'Email already exists');
  return value;
}
function bookingFields(input, old) {
  const customerId = String(input.customerId ?? old?.customerId ?? ''), roomId = String(input.roomId ?? old?.roomId ?? '');
  const customer = db.customers.find(x => x.id === customerId), room = db.rooms.find(x => x.id === roomId);
  if (!customer) throw fail(404,'Customer not found'); if (!room) throw fail(404,'Room not found');
  if (room.status !== 'Available') throw fail(409,'Room is not available');
  const checkInDate = new Date(input.checkInDate ?? old?.checkInDate), checkOutDate = new Date(input.checkOutDate ?? old?.checkOutDate), numberOfGuests = Number(input.numberOfGuests ?? old?.numberOfGuests);
  if (!Number.isFinite(+checkInDate) || !Number.isFinite(+checkOutDate) || checkOutDate <= checkInDate) throw fail(400,'Check-out date must be later than check-in date');
  if (!Number.isInteger(numberOfGuests) || numberOfGuests <= 0 || numberOfGuests > room.capacity) throw fail(400,'Number of guests must be positive and within room capacity');
  if (db.bookings.some(x => x.id !== old?.id && x.bookingStatus === 'Confirmed' && x.roomId === roomId && checkInDate < new Date(x.checkOutDate) && checkOutDate > new Date(x.checkInDate))) throw fail(409,'Room has an overlapping confirmed booking');
  return { id: old?.id || id(), customerId, roomId, checkInDate, checkOutDate, numberOfGuests, totalAmount: room.pricePerNight * Math.ceil((checkOutDate-checkInDate)/86400000), bookingStatus: old?.bookingStatus || 'Confirmed', bookingDate: old?.bookingDate || new Date() };
}
const bookingView = b => ({ ...b, customerId: db.customers.find(c => c.id === b.customerId) || null, roomId: db.rooms.find(r => r.id === b.roomId) || null });
module.exports = { db, id, fail, validId, roomFields, customerFields, bookingFields, bookingView };
