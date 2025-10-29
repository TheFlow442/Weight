# VoltaView: Smart Solar Microgrid Management Dashboard

VoltaView is a modern, responsive web application designed for real-time monitoring and intelligent management of a solar microgrid system. It provides a comprehensive dashboard that visualizes live sensor data and leverages Generative AI to derive advanced analytics and predictive maintenance alerts.

## Core Features

- **Real-Time Monitoring**: The main dashboard displays live data from connected hardware (like an ESP32), showing key metrics such as Voltage, Current, Power, and Temperature. The UI uses placeholder data that refreshes every 5 seconds when no live connection is active, simulating a dynamic environment.

- **AI-Powered Analytics**: VoltaView goes beyond simple data display. It uses Google's Gemini model via Genkit to analyze raw sensor readings and derive complex insights, including:
  - **Battery Health**: An estimated percentage of the battery's long-term health based on operating temperature.
  - **Time to Full**: An intelligent estimate of the time remaining to fully charge the battery.
  - **Solar Irradiance**: Converts raw light sensor data into an estimated W/m² value.

- **Predictive Maintenance**: The AI model acts as an expert system, identifying potential hardware issues before they become critical. It can generate alerts for conditions like an inverter not producing power during daylight hours or unusual voltage spikes.

- **Community-Level Monitoring**: The application is structured to monitor multiple, distinct communities (Community A, B, and C), each with its own set of nodes and detailed performance charts.

- **AI-Generated Reports**: Users can generate analytical reports. The "AI Summary" feature provides a natural language summary of grid performance over a selected period, identifying trends and key events.

- **ESP32 Connection Guide**: A dedicated page provides clear, step-by-step instructions for hardware developers on how to connect an ESP32 or other microcontrollers to the Firebase backend using the Firestore REST API and anonymous authentication.

## Technology Stack

VoltaView is built with a modern, robust, and scalable tech stack:

- **Frontend**:
  - **Framework**: [Next.js](https://nextjs.org/) (with App Router)
  - **Language**: [TypeScript](https://www.typescriptlang.org/)
  - **UI Library**: [React](https://react.dev/)
  - **Styling**: [Tailwind CSS](https://tailwindcss.com/)
  - **Components**: [Shadcn/UI](https://ui.shadcn.com/)
  - **Charts**: [Recharts](https://recharts.org/)

- **Backend & AI**:
  - **Database**: [Google Firestore](https://firebase.google.com/docs/firestore)
  - **Authentication**: [Firebase Authentication](https://firebase.google.com/docs/auth) (Anonymous sign-in for devices)
  - **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit)
  - **AI Model**: Google's `gemini-2.5-flash`

- **Deployment**:
  - The application is configured for deployment on [Firebase App Hosting](https://firebase.google.com/docs/app-hosting).

This project serves as a powerful demonstration of integrating real-time data, AI-driven analysis, and a modern web frontend to create a sophisticated IoT management platform.