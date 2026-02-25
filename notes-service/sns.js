// sns.js
import AWS from "aws-sdk";

// ECS Task Role provides credentials automatically
const sns = new AWS.SNS({ region: "us-east-1" });

export const publishNotification = async (message) => {
  try {
    const result = await sns.publish({
      Message: message,
      TopicArn: "arn:aws:sns:us-east-1:732716521491:smart-notes-notifications"
    }).promise();
    console.log("SNS message sent:", result.MessageId);
  } catch (err) {
    console.error("Error sending SNS message:", err);
  }
};
