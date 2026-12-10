const chai = require('chai');
const chaiHttp = require('chai-http');
const { expect } = chai;
chai.use(chaiHttp);

const app = require('../server');

describe('GET /api/books/:id (REST API endpoint)', () => {
  it('valid: returns the matching book for a known id', async () => {
    const res = await chai.request(app).get('/api/books/b3');
    expect(res).to.have.status(200);
    expect(res.body.data).to.include({ id: 'b3', title: 'Pride and Prejudice' });
  });

  it('invalid/error: returns 404 for an id that does not exist', async () => {
    const res = await chai.request(app).get('/api/books/zzz');
    expect(res).to.have.status(404);
    expect(res.body.message).to.equal('Book not found');
  });

  it('edge case: returns 404 for an empty-looking id segment', async () => {
    // Express collapses "//" so this still hits :id as a non-matching value
    const res = await chai.request(app).get('/api/books/%20');
    expect(res).to.have.status(404);
  });
});

describe('GET /api/books/:id/discount (uses the calculation function)', () => {
  it('valid: returns a correctly discounted price for a known book', async () => {
    const res = await chai.request(app).get('/api/books/b2/discount?percent=10');
    expect(res).to.have.status(200);
    expect(res.body.data.originalPrice).to.equal(12.5);
    expect(res.body.data.discountedPrice).to.equal(11.25);
  });

  it('invalid/error: returns 400 for an out-of-range discount percent', async () => {
    const res = await chai.request(app).get('/api/books/b2/discount?percent=250');
    expect(res).to.have.status(400);
  });
});
