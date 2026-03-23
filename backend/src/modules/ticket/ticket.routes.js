const express        = require('express');
const router         = express.Router();
const { getTickets, resolveTicket } = require('./ticket.controller');

router.get('/',              getTickets);
router.post('/:id/resolve',  resolveTicket);

module.exports = router;
