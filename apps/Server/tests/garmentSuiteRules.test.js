import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { ROLES, calculateInvoiceTotals } from '@garment-suite/shared';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/modules/auth/token.service.js';
import { User } from '../src/modules/auth/user.model.js';
import { resolveGstRatePercent } from '../src/modules/settings/settings.service.js';
import { getFinancialYearCode } from '../src/modules/billing/invoiceNumber.service.js';
import { assertSeedEnvironmentAllowed } from '../src/database/seeds/seed.config.js';
import { sendSuccess } from '../src/utils/apiResponse.js';
import { buildVisibilityFilter } from '../src/modules/notifications/notification.service.js';

describe('GarmentSuite Billing, Multi-Branch RBAC, GST Rules & FY Numbering', () => {
  it('resolves GST rates by HSN and price slab from Settings without hardcoding', () => {
    const settings = {
      defaultGstRatePercent: 5,
      gstRules: [
        { hsnCode: '6203', minPaise: 0, maxPaise: 100000, gstRatePercent: 5 },
        { hsnCode: '6203', minPaise: 100001, maxPaise: null, gstRatePercent: 12 },
        { hsnCode: '*', minPaise: 0, maxPaise: 100000, gstRatePercent: 5 },
        { hsnCode: '*', minPaise: 100001, maxPaise: null, gstRatePercent: 18 },
      ],
    };

    assert.equal(resolveGstRatePercent(settings, { hsnCode: '620342', unitPricePaise: 99900 }), 5);
    assert.equal(resolveGstRatePercent(settings, { hsnCode: '620342', unitPricePaise: 149900 }), 12);
    assert.equal(resolveGstRatePercent(settings, { hsnCode: '640300', unitPricePaise: 249900 }), 18);
  });

  it('computes April-to-March financial year codes accurately', () => {
    assert.equal(getFinancialYearCode(new Date('2026-04-01T00:00:00Z')), '2627');
    assert.equal(getFinancialYearCode(new Date('2027-03-31T00:00:00Z')), '2627');
    assert.equal(getFinancialYearCode(new Date('2026-03-31T00:00:00Z')), '2526');
  });

  it('computes roundOffPaise and integer-paise CGST/SGST totals', () => {
    const totals = calculateInvoiceTotals({
      items: [
        {
          productId: 'p1',
          variantId: 'v1',
          name: 'Polo',
          sku: 'POLO-1',
          qty: 1,
          unitPricePaise: 99950,
          discountPaise: 0,
          gstRatePercent: 5,
        },
      ],
      isInterState: false,
      isTaxInclusive: true,
    });
    assert.equal(totals.roundOffPaise, 50);
    assert.equal(totals.grandTotalPaise, 100000);
    assert.equal(totals.cgstPaise + totals.sgstPaise, totals.totalTaxPaise);
  });

  it('blocks non-Owner roles from Owner-only profit, branch comparison, and audit endpoints', async () => {
    const app = createApp();
    const adminToken = signAccessToken({
      _id: 'u-admin',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.ADMIN,
    });
    const managerToken = signAccessToken({
      _id: 'u-mgr',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.MANAGER,
    });

    const [r1, r2, r3, r4] = await Promise.all([
      request(app).get('/api/v1/reports/profit').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/v1/reports/branches').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/v1/audit').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/v1/reports/profit').set('Authorization', `Bearer ${managerToken}`),
    ]);

    assert.equal(r1.status, 403);
    assert.equal(r2.status, 403);
    assert.equal(r3.status, 403);
    assert.equal(r4.status, 403);
  });

  it('enforces branch scope so non-Owner/Admin cannot query unassigned branches', async () => {
    const app = createApp();
    const cashierToken = signAccessToken({
      _id: 'u-cashier',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.CASHIER,
    });

    const res = await request(app)
      .get('/api/v1/invoices?branchId=br-other')
      .set('Authorization', `Bearer ${cashierToken}`);

    assert.equal(res.status, 403);
    assert.match(res.body.message, /branch is forbidden/i);
  });

  it('blocks Accountant from creating/cancelling bills, counters, and transfers; rejects DELETE on /invoices', async () => {
    const app = createApp();
    const accountantToken = signAccessToken({
      _id: 'u-acc',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.ACCOUNTANT,
    });

    const [rCreate, rCancel, rDelete, rCounter, rTransfer] = await Promise.all([
      request(app)
        .post('/api/v1/invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({}),
      request(app)
        .post('/api/v1/invoices/507f1f77bcf86cd799439011/cancel')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({ reason: 'Test' }),
      request(app)
        .delete('/api/v1/invoices/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${accountantToken}`),
      request(app)
        .post('/api/v1/counters/open')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({ branchId: 'br-1', openingCashPaise: 100000 }),
      request(app)
        .post('/api/v1/inventory/transfers')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({}),
    ]);

    assert.equal(rCreate.status, 403);
    assert.equal(rCancel.status, 403);
    assert.equal(rDelete.status, 404);
    assert.equal(rCounter.status, 403);
    assert.equal(rTransfer.status, 403);
  });

  it('enforces Staff and Supplier RBAC, Admin target-role restrictions, no delete routes, and strips passwordHash', async () => {
    const app = createApp();
    const adminToken = signAccessToken({
      _id: 'u-admin',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.ADMIN,
    });
    const managerToken = signAccessToken({
      _id: 'u-mgr',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.MANAGER,
    });
    const cashierToken = signAccessToken({
      _id: 'u-cashier',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.CASHIER,
    });

    const [
      mgrStaffGet,
      cashierStaffGet,
      cashierSupplierGet,
      cashierSupplierPost,
      adminCreateOwner,
      adminCreateAdmin,
      delEmployee,
      delSupplier,
    ] = await Promise.all([
      request(app).get('/api/v1/employees').set('Authorization', `Bearer ${managerToken}`),
      request(app).get('/api/v1/employees').set('Authorization', `Bearer ${cashierToken}`),
      request(app).get('/api/v1/suppliers').set('Authorization', `Bearer ${cashierToken}`),
      request(app)
        .post('/api/v1/suppliers')
        .set('Authorization', `Bearer ${cashierToken}`)
        .send({ name: 'Test Supplier', phone: '9876543210' }),
      request(app)
        .post('/api/v1/employees')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Blocked Owner',
          email: 'blocked-owner@example.com',
          phone: '9876543210',
          password: 'Password123',
          role: ROLES.OWNER,
        }),
      request(app)
        .post('/api/v1/employees')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Blocked Admin',
          email: 'blocked-admin@example.com',
          phone: '9876543210',
          password: 'Password123',
          role: ROLES.ADMIN,
        }),
      request(app)
        .delete('/api/v1/employees/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`),
      request(app)
        .delete('/api/v1/suppliers/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`),
    ]);

    assert.equal(mgrStaffGet.status, 403);
    assert.equal(cashierStaffGet.status, 403);
    assert.equal(cashierSupplierGet.status, 403);
    assert.equal(cashierSupplierPost.status, 403);
    assert.equal(adminCreateOwner.status, 403);
    assert.equal(adminCreateAdmin.status, 403);
    assert.equal(delEmployee.status, 404);
    assert.equal(delSupplier.status, 404);

    const userJson = new User({
      businessId: '507f1f77bcf86cd799439011',
      name: 'Staff User',
      email: 'staff@example.com',
      phone: '9876543210',
      passwordHash: '$2a$12$secret',
      resetPasswordTokenHash: 'tokensecret',
      resetPasswordExpiresAt: new Date(),
      role: ROLES.CASHIER,
    }).toJSON();

    assert.equal(userJson.passwordHash, undefined);
    assert.equal(userJson.resetPasswordTokenHash, undefined);
    assert.equal(userJson.resetPasswordExpiresAt, undefined);
  });

  it('refuses to run seed in production and rejects placeholder SEED_DEMO_PASSWORD', () => {
    assert.throws(
      () =>
        assertSeedEnvironmentAllowed({
          NODE_ENV: 'production',
          SEED_DEMO_PASSWORD: 'StrongPassword123',
        }),
      /blocked in production/i
    );

    assert.throws(
      () =>
        assertSeedEnvironmentAllowed({
          NODE_ENV: 'development',
          SEED_DEMO_PASSWORD: 'change-me-demo-password',
        }),
      /placeholder/i
    );

    assert.doesNotThrow(() =>
      assertSeedEnvironmentAllowed({
        NODE_ENV: 'development',
        SEED_DEMO_PASSWORD: 'ValidDemoPassword123',
      })
    );
  });

  it('strips cost & profit from Cashier API responses and enforces Inventory vs Accountant supplier payment split', async () => {
    let capturedBody;
    const mockRes = {
      req: { user: { role: ROLES.CASHIER } },
      status(code) {
        this.code = code;
        return this;
      },
      json(payload) {
        capturedBody = payload;
        return payload;
      },
    };
    sendSuccess(mockRes, {
      data: {
        variant: { sku: 'POLO-M', sellingPricePaise: 79900, costPricePaise: 42000 },
        summary: { salesPaise: 100000, profitPaise: 30000, grossProfitPaise: 30000 },
      },
    });
    assert.equal(capturedBody.data.variant.sellingPricePaise, 79900);
    assert.equal(capturedBody.data.variant.costPricePaise, undefined);
    assert.equal(capturedBody.data.summary.profitPaise, undefined);
    assert.equal(capturedBody.data.summary.grossProfitPaise, undefined);

    const app = createApp();
    const invToken = signAccessToken({
      _id: 'u-inv',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.INVENTORY_CLERK,
    });
    const accToken = signAccessToken({
      _id: 'u-acc',
      businessId: 'biz-1',
      branchIds: ['br-1'],
      role: ROLES.ACCOUNTANT,
    });

    const [invPay, invPurchasePaid, accPurchaseEdit, accSupplierEdit] = await Promise.all([
      request(app)
        .post('/api/v1/suppliers/507f1f77bcf86cd799439011/payments')
        .set('Authorization', `Bearer ${invToken}`)
        .send({ amountPaise: 10000 }),
      request(app)
        .post('/api/v1/purchases')
        .set('Authorization', `Bearer ${invToken}`)
        .send({
          branchId: 'br-1',
          supplierId: '507f1f77bcf86cd799439011',
          purchaseInvoiceNo: 'INV-1',
          paidPaise: 5000,
          items: [
            {
              productId: '507f1f77bcf86cd799439012',
              variantId: '507f1f77bcf86cd799439013',
              qty: 1,
              costPricePaise: 5000,
            },
          ],
        }),
      request(app)
        .post('/api/v1/purchases')
        .set('Authorization', `Bearer ${accToken}`)
        .send({}),
      request(app)
        .post('/api/v1/suppliers')
        .set('Authorization', `Bearer ${accToken}`)
        .send({ name: 'Sup', phone: '9876543210' }),
    ]);

    assert.equal(invPay.status, 403);
    assert.equal(invPurchasePaid.status, 403);
    assert.equal(accPurchaseEdit.status, 403);
    assert.equal(accSupplierEdit.status, 403);
  });

  it('resolves category-scoped apparel GST slabs (<=2500 is 5%, >2500 is 18%) on actual discounted sale value', () => {
    const settings = {
      defaultGstRatePercent: 5,
      gstRules: [
        { categoryId: 'cat-apparel', hsnCode: '*', minPaise: 0, maxPaise: 250000, gstRatePercent: 5 },
        { categoryId: 'cat-apparel', hsnCode: '*', minPaise: 250001, maxPaise: null, gstRatePercent: 18 },
        { categoryId: 'cat-elec', hsnCode: '*', minPaise: 0, maxPaise: null, gstRatePercent: 18 },
      ],
    };

    // Undiscounted saree at Rs.2800 -> 18%
    assert.equal(
      resolveGstRatePercent(settings, {
        categoryId: 'cat-apparel',
        hsnCode: '5007',
        unitPricePaise: 280000,
      }),
      18
    );

    // Discounted saree actual net Rs.2400 -> 5%
    assert.equal(
      resolveGstRatePercent(settings, {
        categoryId: 'cat-apparel',
        hsnCode: '5007',
        unitPricePaise: 240000,
      }),
      5
    );

    // Electronics category at Rs.649 -> 18%
    assert.equal(
      resolveGstRatePercent(settings, {
        categoryId: 'cat-elec',
        hsnCode: '8504',
        unitPricePaise: 64900,
      }),
      18
    );
  });

  it('enforces notification RBAC permissions, per-user read filter, and branch scope on the server', async () => {
    const app = createApp();
    const cashierToken = signAccessToken({
      _id: '507f1f77bcf86cd799439011',
      businessId: '507f1f77bcf86cd799439001',
      branchIds: ['507f1f77bcf86cd799439021'],
      role: ROLES.CASHIER,
    });

    const [unauthRes, crossBranchRes, crossBranchReadAll] = await Promise.all([
      request(app).get('/api/v1/notifications/unread-count'),
      request(app)
        .get('/api/v1/notifications?branchId=507f1f77bcf86cd799439022')
        .set('Authorization', `Bearer ${cashierToken}`),
      request(app)
        .patch('/api/v1/notifications/read-all?branchId=507f1f77bcf86cd799439022')
        .set('Authorization', `Bearer ${cashierToken}`),
    ]);

    assert.equal(unauthRes.status, 401);
    assert.equal(crossBranchRes.status, 403);
    assert.equal(crossBranchReadAll.status, 403);

    const cashierUnreadFilter = buildVisibilityFilter({
      businessId: '507f1f77bcf86cd799439001',
      tenant: {
        businessId: '507f1f77bcf86cd799439001',
        branchIds: ['507f1f77bcf86cd799439021'],
        allBranches: false,
      },
      role: ROLES.CASHIER,
      filter: 'unread',
      userId: '507f1f77bcf86cd799439011',
    });

    const serialized = JSON.stringify(cashierUnreadFilter);
    assert.equal(serialized.includes('purchase:read'), false);
    assert.equal(serialized.includes('transfer:manage'), false);
    assert.equal(serialized.includes('credit:approve'), false);
    assert.equal(serialized.includes('507f1f77bcf86cd799439021'), true);
    assert.equal(serialized.includes('507f1f77bcf86cd799439011'), true);

    const emptyBranchUserFilter = buildVisibilityFilter({
      businessId: '507f1f77bcf86cd799439001',
      tenant: {
        businessId: '507f1f77bcf86cd799439001',
        branchIds: [],
        allBranches: false,
      },
      role: ROLES.CASHIER,
    });
    assert.equal(JSON.stringify(emptyBranchUserFilter).includes('"branchId":{"$in":[]}'), true);
  });
});
