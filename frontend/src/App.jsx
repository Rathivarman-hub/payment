import axios from "axios";
import { useState } from "react";
import "./App.css";

function App() {
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;
	const [book, setBook] = useState({
		name: "The Fault In Our Stars",
		author: "John Green",
		img: "https://images-na.ssl-images-amazon.com/images/I/817tHNcyAgL.jpg",
		price: 250,
	});

	const initPayment = (data) => {
		const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
		console.log("Initiating Payment with Key:", key?.substring(0, 8) + "...");
		
		if (!window.Razorpay) {
			console.error("Razorpay SDK not loaded! Check your connection or index.html");
			alert("Razorpay SDK failed to load. Please check your internet connection.");
			return;
		}

		if (!key) {
			console.error("Razorpay Key ID is missing!");
			alert("Razorpay Key ID is missing. Check your .env file.");
			return;
		}

		const options = {
			key: key,
			amount: data.amount,
			currency: data.currency,
			name: book.name,
			description: "Test Transaction",
			image: book.img,
			order_id: data.id,
			handler: async (response) => {
				try {
					console.log("Payment Success Response:", response);
					const verifyUrl = `${BASE_URL}/api/payment/verify`;
					const { data: verifyData } = await axios.post(verifyUrl, response);
					console.log("Verification Result:", verifyData);
					alert("Payment Successful! Order ID: " + data.id);
				} catch (error) {
					console.error("Verification Error:", error);
					alert("Verification failed, but payment might have gone through. Check console.");
				}
			},
			prefill: {
				name: "Test User",
				email: "test.user@example.com",
				contact: "9999999999",
			},
			notes: {
				address: "Razorpay Corporate Office",
			},
			theme: {
				color: "#6366f1",
			},
			retry: {
				enabled: true,
				max_count: 3
			},
			modal: {
				ondismiss: function () {
					console.log("Payment modal closed by user");
				},
			},
		};
		const rzp1 = new window.Razorpay(options);
		rzp1.open();

		rzp1.on('payment.failed', function (response) {
			console.error("Payment Failed:", response.error);
			alert("Payment failed: " + response.error.description);
		});
	};

	const handlePayment = async () => {
		try {
			if (!BASE_URL) {
				console.error("VITE_API_BASE_URL is not defined in .env");
				alert("Configuration error: API Base URL is missing.");
				return;
			}
			console.log("Creating order for amount:", book.price);
			const orderUrl = `${BASE_URL}/api/payment/orders`;
			const { data: response } = await axios.post(orderUrl, { amount: book.price });
			
			if (response && response.data) {
				console.log("Order Created Successfully:", response.data);
				initPayment(response.data);
			} else {
				throw new Error("Invalid order response from server");
			}
		} catch (error) {
			console.error("Error during payment flow:", error);
			alert("Server error: Could not create order. Make sure the backend is running.");
		}
	};

	return (
		<div className="App">
			<div className="book_container">
				<img src={book.img} alt={book.name} className="book_img" />
				<div className="book_details">
					<h1 className="book_name">{book.name}</h1>
					<p className="book_author">by {book.author}</p>
					<p className="book_price">
						Price: <span>&#x20B9; {book.price}</span>
					</p>
					<button onClick={handlePayment} className="buy_btn">
						Buy Now
					</button>
				</div>
			</div>
		</div>
	);
}

export default App;