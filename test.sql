model User {
  id        String   @id @default(uuid())
  username  String
  email     String   @unique
  phone     String   @unique
  password  String
  status    UserStatus @default(ACTIVE)

  wallets           Wallet[]
  idempotencyKeys   IdempotencyKey[]
  paymentIntents    PaymentIntent[]
  auditLogs         AuditLog[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}


model Wallet {
  id       String   @id @default(uuid())
  userId   String
  name     String
  currency String   @default("NGN")
  status   WalletStatus @default(ACTIVE)

  user          User          @relation(fields: [userId], references: [id])
  transactions  Transaction[]
  ledgerEntries LedgerEntry[]
  paymentIntents PaymentIntent[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Transaction {
  id        String   @id @default(uuid())
  reference String   @unique
  walletId  String
  type      TransactionType
  amount    Decimal
  status    TransactionStatus
  narration String?

  wallet        Wallet         @relation(fields: [walletId], references: [id])
  ledgerEntries LedgerEntry[]
  transfer      Transfer?
  idempotencyKey IdempotencyKey?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Transaction {
  id        String   @id @default(uuid())
  reference String   @unique
  walletId  String
  type      TransactionType
  amount    Decimal
  status    TransactionStatus
  narration String?

  wallet        Wallet         @relation(fields: [walletId], references: [id])
  ledgerEntries LedgerEntry[]
  transfer      Transfer?
  idempotencyKey IdempotencyKey?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model LedgerEntry {
  id            String   @id @default(uuid())
  walletId      String
  transactionId String
  type          LedgerType
  amount        Decimal
  balanceAfter  Decimal

  wallet      Wallet      @relation(fields: [walletId], references: [id])
  transaction Transaction @relation(fields: [transactionId], references: [id])

  createdAt DateTime @default(now())
}

model Transfer {
  id              String   @id @default(uuid())
  fromWalletId    String
  toWalletId      String
  transactionId   String   @unique
  status          TransactionStatus

  transaction Transaction @relation(fields: [transactionId], references: [id])

  createdAt DateTime @default(now())
}

model IdempotencyKey {
  id            String   @id @default(uuid())
  userId        String
  key           String   @unique
  requestHash   String
  status        IdempotencyStatus
  transactionId String?

  user        User         @relation(fields: [userId], references: [id])
  transaction Transaction? @relation(fields: [transactionId], references: [id])

  createdAt DateTime @default(now())
  expiresAt DateTime
}

model PaymentIntent {
  id        String   @id @default(uuid())
  userId    String
  walletId  String
  gateway   PaymentGateway
  reference String   @unique
  amount    Decimal
  status    TransactionStatus

  user   User   @relation(fields: [userId], references: [id])
  wallet Wallet @relation(fields: [walletId], references: [id])

  createdAt DateTime @default(now())
}

model Webhook {
  id        String   @id @default(uuid())
  gateway   PaymentGateway
  event     String
  reference String
  payload   Json
  processed Boolean  @default(false)

  createdAt DateTime @default(now())
}

model AuditLog {
  id         String   @id @default(uuid())
  userId     String?
  action     String
  ipAddress  String?
  userAgent  String?
  metadata   Json?

  user User? @relation(fields: [userId], references: [id])

  createdAt DateTime @default(now())
}

enum UserStatus {
  ACTIVE
  SUSPENDED
}

enum WalletStatus {
  ACTIVE
  FROZEN
}

enum TransactionType {
  TRANSFER
  FUNDING
  WITHDRAWAL
  REVERSAL
}

enum TransactionStatus {
  PENDING
  SUCCESS
  FAILED
  REVERSED
}

enum LedgerType {
  DEBIT
  CREDIT
}

enum IdempotencyStatus {
  PENDING
  SUCCESS
  FAILED
}

enum PaymentGateway {
  PAYSTACK
  STRIPE
}
