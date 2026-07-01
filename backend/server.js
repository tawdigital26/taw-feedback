import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 WhatsApp credentials
const TOKEN = "YOUR_ACCESS_TOKEN";
const PHONE_NUMBER_ID = "YOUR_PHONE_NUMBER_ID";
const ADMIN_PHONE = "918015307095";

app.post("/send-feedback", async (req, res) => {
  const data = req.body;

  const message = `🔔 New Feedback Alert

Name: ${data.customerName}
Mobile: ${data.mobile}
City: ${data.city}

Equipment: ${data.equipmentType}
Service: ${data.serviceType}

Ratings:
Product: ${data.productRating}
Service: ${data.serviceRating}
Technician: ${data.technicianRating}
Overall: ${data.average}/5

Feedback:
${data.comment}`;

  try {
    await axios.post(
      `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: ADMIN_PHONE,
        type: "text",
        text: { body: message }
      },
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.json({ success: true });

  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ success: false });
  }
});

app.listen(3000, () =>
  console.log("✅ Backend running on port 3000")
);