import "./Contact.css";

function Contact() {
  return (
    <div className="contact-page">
      <section className="contact-hero">
        <h1>Contact Us</h1>
        <p>Have a question about a rental? Get in touch with us.</p>
      </section>

      <section className="contact-content">
        <div className="contact-info">
          <h2>Get in Touch</h2>

          <div className="contact-item">
            <h3>Email</h3>
            <p>support@omnirental.com</p>
          </div>

          <div className="contact-item">
            <h3>Phone</h3>
            <p>+91 00000 00000</p>
          </div>

          <div className="contact-item">
            <h3>Address</h3>
            <p>Your company address will appear here.</p>
          </div>
        </div>

        <form className="contact-form">
          <h2>Send a Message</h2>

          <div className="contact-form-group">
            <label>Name</label>
            <input type="text" placeholder="Enter your name" />
          </div>

          <div className="contact-form-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" />
          </div>

          <div className="contact-form-group">
            <label>Subject</label>
            <input type="text" placeholder="Enter subject" />
          </div>

          <div className="contact-form-group">
            <label>Message</label>
            <textarea
              rows="5"
              placeholder="Write your message"
            ></textarea>
          </div>

          <button type="submit" className="contact-button">
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}

export default Contact;