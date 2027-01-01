
import hero from "../assets/About.png";
import { useState } from "react";
import axios from "axios";
import "../styles/About.css";

function About() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sending, setSending] = useState(false);


  // Send contact message to the backend
  async function handleSubmit(e) {

    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {

      setSending(true);

      const response = await axios.post(
        "https://savor-recipe-discovery-website.onrender.com/api/contact",
        {
          name: name.trim(),
          email: email.trim(),
          message: message.trim()
        }
      );

      // Display success message
      setSuccess(response.data.message);

      // Clear the form
      setName("");
      setEmail("");
      setMessage("");

    } catch (err) {

      console.error("Contact form error:", err);

      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {

      setSending(false);

    }
  }


  return (
    <div className="about-container">

      <section className="about-hero">

        <div className="about-hero-text">
          <span className="about-badge">Our Story</span>

          <h1>
            Good food. Beautiful moments. Endless inspiration.
          </h1>

          <p className="about-subtext">
            Savor was built for passionate home cooks and food lovers
            seeking simple, wholesome, and nourishing recipes for
            every occasion.
          </p>
        </div>

        <div className="about-hero-image">
          <img
            src={hero}
            alt="Melon popsicle with fresh melon slices"
          />
        </div>

      </section>


      <section className="about-info-grid">

        <div className="info-card">
          <h2>Why SAVOR?</h2>

          <ul className="savor-list">
            <li>Discover simple and delicious new recipes</li>
            <li>Find daily inspiration for everyday meals</li>
            <li>Explore authentic culinary traditions and cuisines</li>
            <li>Make your cooking experience effortless and enjoyable</li>
          </ul>
        </div>


        <div className="info-card philosophy-card">
          <h2>Our Philosophy</h2>

          <p>
            We believe that food is far more than just a daily meal.
            It is an expression of creativity, a source of comfort,
            and the ultimate way to bring people together around
            the table.
          </p>
        </div>

      </section>


      <section className="contact-section">

        <div className="contact-card">

          <h2>Get in Touch</h2>

          <p className="contact-subtitle">
            Have a question or feedback? We’d love to hear from you.
          </p>


          <form onSubmit={handleSubmit} className="contact-form">

            <div className="form-group">
              <label htmlFor="name">Name</label>

              <input
                id="name"
                type="text"
                value={name}
                required
                maxLength="100"
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
              />
            </div>


            <div className="form-group">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                type="email"
                value={email}
                required
                maxLength="254"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
              />
            </div>


            <div className="form-group">
              <label htmlFor="message">Message</label>

              <textarea
                id="message"
                rows="4"
                value={message}
                required
                maxLength="5000"
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your message here"
              />
            </div>


            {error && (
              <p className="error-message">{error}</p>
            )}

            {success && (
              <p className="success-message">{success}</p>
            )}


            <button
              type="submit"
              className="btn btn-submit"
              disabled={sending}
            >
              {sending ? "Sending..." : "Send Message"}
            </button>

          </form>

        </div>

      </section>

    </div>
  );
}

export default About;
