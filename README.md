\# RentEase – Rental Property Marketplace



RentEase is a MERN stack-based rental property marketplace designed to connect property owners with people searching for rental homes in Chennai.



\## Features



\### Tenant

\- Browse and search rental properties.

\- Filter property listings.

\- View property details and images.

\- Save favourite properties.

\- Send rental enquiries.

\- View submitted enquiries.



\### Property Owner

\- Register and log in.

\- Add rental property listings.

\- Upload multiple property images.

\- View, edit and delete property listings.

\- View tenant enquiries and update their status.



\### General

\- JWT-based authentication.

\- Role-based access control.

\- Responsive user interface.



\## Technology Stack



\- Frontend: React, Vite, React Router

\- Backend: Node.js, Express.js

\- Database: MongoDB, Mongoose

\- Authentication: JWT, bcryptjs

\- File Upload: Multer

\- Icons: Lucide React



\## Project Structure



RentEase/

├── client/

├── server/

│   ├── config/

│   ├── controllers/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   └── server.js

├── .gitignore

└── README.md



\## Prerequisites



\- Node.js and npm

\- MongoDB

\- Git



\## Installation and Setup



\### 1. Clone the repository



```bash

git clone https://github.com/Sheik2006/RentEase.git

cd RentEase



\## API Endpoints



Base URL: `http://localhost:5000/api`



\### Authentication



| Method | Endpoint | Description |

|---|---|---|

| POST | `/auth/register` | Register a user |

| POST | `/auth/login` | User login |

| GET | `/auth/me` | Get authenticated user |



\### Properties



| Method | Endpoint | Description |

|---|---|---|

| GET | `/properties` | Get property listings |

| GET | `/properties/:id` | Get property details |

| POST | `/properties` | Create property listing |

| POST | `/properties/upload-images` | Upload property images |

| GET | `/properties/owner/my-properties` | Get owner's listings |

| PUT | `/properties/:id` | Update property |

| DELETE | `/properties/:id` | Delete property |



\### Enquiries



| Method | Endpoint | Description |

|---|---|---|

| POST | `/enquiries` | Submit an enquiry |

| GET | `/enquiries/tenant` | Get tenant enquiries |

| GET | `/enquiries/owner` | Get owner enquiries |

| PATCH | `/enquiries/owner/:enquiryId/status` | Update enquiry status |



\## Environment Variables



| Variable | Description |

|---|---|

| PORT | Backend server port |

| MONGO\_URI | MongoDB connection URI |

| JWT\_SECRET | JWT authentication secret |



Never upload `.env` files or secret credentials to GitHub.



\## Author



\*\*Sheik Abdul Khadar A\*\*



GitHub: https://github.com/Sheik2006



Project Repository: https://github.com/Sheik2006/RentEase

