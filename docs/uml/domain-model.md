# Domain model

The domain module has no React and no `localStorage` imports. Services and the repository speak these types.

```mermaid
classDiagram
  class UserAccount {
    +id: string
    +role: farmer or buyer
    +phone: string
    +passwordDigest: string
    +salt: string
    +createdAt: string
  }

  class FarmerProfile {
    +accountId: string
    +fullName: string
    +email: string
    +farmName: string
    +about: string
    +produce: string[]
    +note: string
    +status: VerificationStatus
    +rejectionReason: string
    +documents: DocumentRecord[]
    +photos: MediaRecord[]
    +video: MediaRecord
    +location: string
  }

  class BuyerProfile {
    +accountId: string
    +fullName: string
    +idNumber: string
    +homeAddress: string
    +shopAddress: string
    +buyerType: BuyerType
    +products: string[]
  }

  class DocumentRecord {
    +slot: DocumentSlot
    +fileName: string
    +mediaType: string
    +byteSize: number
  }

  class MediaRecord {
    +fileName: string
    +mediaType: string
    +byteSize: number
    +previewUrl: string
  }

  class SeedFarmer {
    +id: string
    +fullName: string
    +farmName: string
    +location: string
    +about: string
    +produce: string[]
    +phone: string
    +verified: true
  }

  class Session {
    +accountId: string
    +role: farmer or buyer
  }

  UserAccount "1" --> "0..1" FarmerProfile
  UserAccount "1" --> "0..1" BuyerProfile
  FarmerProfile "1" --> "0..5" DocumentRecord
  FarmerProfile "1" --> "0..3" MediaRecord
  FarmerProfile "1" --> "0..1" MediaRecord : video
```

`VerificationStatus` is a closed union: `details`, `documents`, `in_review`, `verified`, `rejected`. Seed farmers are not accounts; they are catalogue entries the directory always shows.

`BuyerType` is `household`, `restaurant`, `retail`, `wholesaler`, `processor`, or `institution`.
