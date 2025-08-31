const mongoose = require('mongoose');

const produceSchema = new mongoose.Schema({
    farmer      : {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    name        : {type: String, required: [true, 'Produce Name is required.']},
    category    : {type: String, required: [true, 'Produce Category is required.']},
    description : {type: String, required: [true, 'Produce description is required.']},
    mass        : {type: Number, required: [true, 'Mass measuremen is required (kg).']},
    price       : {type: Number, required: [true, 'Produce Price is required.']},
    stock       : {type: Number, required: [true, 'Produce stock is required.']},
    image       : {type: [String], default: []},
    isActive    : {type: Boolean, default: true}
},  {timestamps : true});

module.exports = mongoose.model('Produce', produceSchema);