import { db, collection, addDoc } from "./firebase.js";

document.getElementById("feedbackForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const customerName = name.value;
  const mobile = mobile.value;
  const city = city.value;
  const equipmentType = equipmentType.value;
  const serviceType = serviceType.value;

  const productRating = +productRating.value;
  const serviceRating = +serviceRating.value;
  const technicianRating = +technicianRating.value;
  const overallRating = +overallRating.value;

  const comment = comment.value;

  const average =
    (productRating + serviceRating + technicianRating + overallRating) / 4;

  await addDoc(collection(db, "feedbacks"), {
    customerName,
    mobile,
    city,
    equipmentType,
    serviceType,
    productRating,
    serviceRating,
    technicianRating,
    overallRating,
    average,
    comment,
    submittedAt: new Date()
  });

  if (average >= 4) {
    window.location.href = "https://g.page/r/CWghFH1kUt-xEBE/review";
  } else {
    await fetch("http://localhost:3000/send-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        mobile,
        city,
        equipmentType,
        serviceType,
        productRating,
        serviceRating,
        technicianRating,
        average,
        comment
      })
    });

    alert("Thank you! Our team will contact you.");
  }
});