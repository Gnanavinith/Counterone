export const commonSchemas = {
  SuccessResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      message: { type: 'string', example: 'Success' },
      data: { type: 'object', nullable: true },
      meta: { type: 'object', nullable: true },
    },
    required: ['success', 'message'],
  },
  ErrorResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'Request failed' },
      errors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string', example: 'email' },
            message: { type: 'string', example: 'Invalid email address' },
          },
        },
      },
    },
    required: ['success', 'message'],
  },
  PaginationMeta: {
    type: 'object',
    properties: {
      page: { type: 'integer', example: 1 },
      limit: { type: 'integer', example: 20 },
      total: { type: 'integer', example: 50 },
      totalPages: { type: 'integer', example: 3 },
    },
  },
  LoginRequest: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email', example: 'owner@garmentsuite.in' },
      password: { type: 'string', format: 'password', example: 'Demo@1234' },
    },
  },
  RegisterRequest: {
    type: 'object',
    required: ['ownerName', 'businessName', 'email', 'mobile', 'password'],
    properties: {
      ownerName: { type: 'string', example: 'Aravind Velmurugan' },
      businessName: { type: 'string', example: 'Garment Suite Retail Pvt. Ltd.' },
      email: { type: 'string', format: 'email', example: 'owner@garmentsuite.in' },
      mobile: { type: 'string', example: '+919876543210' },
      password: { type: 'string', format: 'password', minLength: 8, example: 'Demo@1234' },
      businessType: { type: 'string', example: 'retail' },
    },
  },
  Product: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '676f1a2b3c4d5e6f7a8b9c0d' },
      name: { type: 'string', example: "Men's Classic Cotton Polo" },
      sku: { type: 'string', example: 'GS-POLO-001' },
      hsnCode: { type: 'string', example: '6105' },
      gstRate: { type: 'number', example: 12 },
      mrpPaise: { type: 'integer', example: 149900, description: 'MRP in integer paise' },
      purchasePricePaise: { type: 'integer', example: 75000, description: 'Cost in integer paise' },
      sellingPricePaise: { type: 'integer', example: 129900, description: 'Selling price in integer paise' },
      isActive: { type: 'boolean', example: true },
    },
  },
  ProductVariant: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '676f1a2b3c4d5e6f7a8b9c0e' },
      productId: { type: 'string', example: '676f1a2b3c4d5e6f7a8b9c0d' },
      size: { type: 'string', example: 'M' },
      color: { type: 'string', example: 'Navy Blue' },
      sku: { type: 'string', example: 'GS-POLO-NAVY-M' },
      barcode: { type: 'string', example: '8901234567890' },
      mrpPaise: { type: 'integer', example: 149900 },
      sellingPricePaise: { type: 'integer', example: 129900 },
      stock: { type: 'integer', example: 25 },
    },
  },
  Invoice: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '676f1a2b3c4d5e6f7a8b9c10' },
      invoiceNumber: { type: 'string', example: 'GS-2026-0001' },
      clientUuid: { type: 'string', format: 'uuid', nullable: true },
      subtotalPaise: { type: 'integer', example: 259800 },
      discountPaise: { type: 'integer', example: 10000 },
      taxPaise: { type: 'integer', example: 29976 },
      grandTotalPaise: { type: 'integer', example: 279800 },
      paidAmountPaise: { type: 'integer', example: 279800 },
      paymentStatus: { type: 'string', enum: ['paid', 'partial', 'unpaid'], example: 'paid' },
      status: { type: 'string', enum: ['completed', 'draft', 'cancelled'], example: 'completed' },
    },
  },
};
