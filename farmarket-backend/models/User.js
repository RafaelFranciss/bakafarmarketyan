const mongoose = require('mongoose');

const userSchema  = new mongoose.Schema({
    firstName         : {type: String, required: [true, 'First Name is required.']},
    lastName          : {type: String, required: [true, 'Last Name is required.']},
    email             : {type: String, required: false},
    contactNumber     : {type: String, required: [true, 'Contact Number is required,'], unique: true},
    password          : {type: String, required: [true, 'Password is required.']},
    address           : {type: String, required: [true, 'Address is required.']},
    role              : {type: String, enumerate: ['Consumer', 'Farmer', 'Admin'], default: 'Consumer'},
    avatar            : {type: String, default: ''},
    appliedFarmer     : {type: Boolean, default: false},
    verificationImage : {type: [String], default: []},
    verificationNote  : {type: String, default: ''},
    farmerDocument    : {type: String, default: ''},    
    isApproved        : {type: Boolean, default: false},
    isBanned          : {type: Boolean, default: false}
},  {timestamps       : true});

module.exports = mongoose.model('User', userSchema);