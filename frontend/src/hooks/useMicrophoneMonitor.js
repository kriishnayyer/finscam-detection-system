import { useRef, useState } from "react";

const PREFERRED_MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
];

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") {
    return "";
  }

  return PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

export function useMicrophoneMonitor({ onChunk, chunkDuration = 4000 }) {
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunkIndexRef = useRef(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isSupported] = useState(
    typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined",
  );
  const [error, setError] = useState("");

  async function startRecording() {
    if (!isSupported) {
      setError("Microphone streaming is not supported in this browser.");
      return;
    }

    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

      recorder.ondataavailable = async (event) => {
        if (!event.data || event.data.size === 0) {
          return;
        }

        chunkIndexRef.current += 1;
        try {
          await onChunk(event.data, chunkIndexRef.current);
        } catch (chunkError) {
          setError(chunkError.message || "Chunk processing failed.");
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
      };

      streamRef.current = stream;
      mediaRecorderRef.current = recorder;
      recorder.start(chunkDuration);
      setIsRecording(true);
    } catch (micError) {
      setError(
        micError.name === "NotAllowedError"
          ? "Microphone permission was denied. You can still use upload mode or demo mode."
          : "Unable to access microphone input.",
      );
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    setIsRecording(false);
  }

  return {
    isRecording,
    isSupported,
    error,
    setError,
    startRecording,
    stopRecording,
  };
}

