import mongoose from 'mongoose'

const RoomSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['Single', 'Double', 'Suite'], required: true },
    price: { type: Number, required: true },
    capacity: { type: Number, required: true },
    status: {
        type: String,
        enum: ['Available', 'Booked'],
        default: 'Available',
    },
    description: { type: String },
    image: { type: String },
})

export default mongoose.model('Room', RoomSchema)
