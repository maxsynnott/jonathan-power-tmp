import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const endpoint =
	"https://emi.azure-api.net/real-time-dispatch/?$filter=PointOfConnectionCode%20eq%20'TAK0331'";
const apiKey = process.env.ELECTRICITY_AUTHORITY_API_KEY;

const fetchPricingData = async () => {
	const response = await fetch(endpoint, {
		headers: {
			"Ocp-Apim-Subscription-Key": apiKey,
		},
	});

	const data = await response.json();

	const takaniniData = data.find(
		(location) => location.PointOfConnectionCode === "TAK0331"
	);

	delete takaniniData.FiveMinuteIntervalNumber;
	delete takaniniData.RunDateTime;
	delete takaniniData.SPDGenerationMegawatt;

	return takaniniData;
};

console.log("Fetching new data...");
const newData = await fetchPricingData();
newData.Timestamp = new Date().toISOString();

const filePath = "./data/prices.json";
const existingFileContent = fs.readFileSync(filePath, "utf-8");
const existingFileData = JSON.parse(existingFileContent);

const conflictingDatapoint = existingFileData.find(
	(priceData) =>
		priceData.PointOfConnectionCode === newData.PointOfConnectionCode &&
		priceData.FiveMinuteIntervalDatetime === newData.FiveMinuteIntervalDatetime
);

if (conflictingDatapoint === undefined) {
	console.log("No conflict found, storing new data...");
	existingFileData.push(newData);
	fs.writeFileSync(filePath, JSON.stringify(existingFileData, null, 4));
} else {
	console.log("Conflicting datapoint found, skipping...");
}

console.log("A insignificant change");
