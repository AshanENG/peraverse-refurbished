import { Routes, Route } from "react-router-dom";
import EventsScreen from "./pages/EventsScreen.jsx";
import SingleEventDetailPage from "./pages/SingleEventDetailPage.jsx";
import Visitor from "../Visitor";
import RecommendedEvents from "./pages/RecommendedEvents.jsx";

export default function Appevents() {
    return (
        <Routes>
            <Route index element={<EventsScreen />} />
            <Route path=":id" element={<SingleEventDetailPage />} />
            <Route path=":eventId/feedback" element={<Visitor mode="feedback"/>} />
            <Route path="recommended" element={<RecommendedEvents />} />
        </Routes>
    );
}
