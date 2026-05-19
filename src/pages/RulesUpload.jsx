import React, { useState } from "react";
import { motion } from "framer-motion";
import { IconFileCode, IconUpload } from "@tabler/icons-react";

export default function RulesUpload() {
  const [rules, setRules] = useState(`package rules;

import com.aaryan.flink.TradeEvent;

global Boolean spikeEnabled;
global Boolean dropEnabled;
global Boolean pumpEnabled;
global Boolean dumpEnabled;
global Boolean volumeEnabled;

global Double spikeThreshold;
global Double dropThreshold;
global Double pumpThreshold;
global Double dumpThreshold;
global Long volumeThreshold;

rule "Spike"
when
    eval(spikeEnabled)

    $t : TradeEvent(
        priceChange > spikeThreshold
    )
then
    $t.setAlert(true);
    $t.setErrorType("SPIKE");
end`);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const uploadRules = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "http://192.168.29.251:8080/uploadRules",
        {
          method: "POST",
          headers: {
            "Content-Type": "text/plain",
          },
          body: rules,
        }
      );

      const data = await response.text();

      if (response.ok) {
        setMessage("✅ " + data);
      } else {
        setMessage("❌ " + data);
      }
    } catch (err) {
      setMessage("❌ Failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020817] text-white p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <IconFileCode size={28} className="text-cyan-400" />
        </div>

        <div>
          <h1 className="text-4xl font-bold">
            Rules Management
          </h1>

          <p className="text-neutral-400 mt-1">
            Upload and manage Drools DRL rules dynamically
          </p>
        </div>
      </div>

      {/* Editor Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="
          bg-gradient-to-b
          from-[#071226]
          to-[#020817]
          border
          border-cyan-500/10
          rounded-3xl
          shadow-[0_0_40px_rgba(0,255,255,0.05)]
          overflow-hidden
        "
      >
        {/* Toolbar */}
        <div className="flex items-center justify-between p-5 border-b border-cyan-500/10">
          <div>
            <h2 className="text-xl font-semibold">
              DRL Rule Editor
            </h2>

            <p className="text-sm text-neutral-400 mt-1">
              Real-time rule upload to Redis + Kafka reload trigger
            </p>
          </div>

          <button
            onClick={uploadRules}
            disabled={loading}
            className="
              flex
              items-center
              gap-2
              bg-cyan-500
              hover:bg-cyan-600
              px-5
              py-3
              rounded-xl
              font-medium
              transition-all
              duration-300
              shadow-lg
              shadow-cyan-500/20
            "
          >
            <IconUpload size={18} />

            {loading ? "Uploading..." : "Upload Rules"}
          </button>
        </div>

        {/* Editor */}
        <div className="p-5">
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder="Paste DRL rules here..."
            className="
              w-full
              h-[650px]
              bg-[#020617]
              border
              border-cyan-500/10
              rounded-2xl
              p-5
              text-green-400
              text-sm
              font-mono
              resize-none
              outline-none
              focus:border-cyan-400/30
              transition-all
            "
          />
        </div>

        {/* Status */}
        {message && (
          <div className="px-5 pb-5">
            <div
              className="
                bg-[#0f172a]
                border
                border-cyan-500/10
                rounded-xl
                p-4
                text-sm
              "
            >
              {message}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}