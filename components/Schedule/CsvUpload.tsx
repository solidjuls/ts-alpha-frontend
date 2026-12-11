import { useState } from "react";
import { useRouter } from "next/router";
import { Spinner } from "@radix-ui/themes";
import Papa from "papaparse";
import { useUploadCsvSchedule } from "hooks/useSchedule";
import { CsvScheduleRow } from "services/schedule.service";

const fileInputStyle: React.CSSProperties = {
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid var(--border)",
  fontSize: "14px",
  color: "var(--primary-text)",
  backgroundColor: "var(--bg-main)",
};

const btnStyle: React.CSSProperties = {
  padding: "8px 16px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  fontWeight: 600,
  color: "var(--primary-text)",
  backgroundColor: "var(--bg-card)",
  cursor: "pointer",
};

const CsvUpload = ({ tournamentId }: { tournamentId: string }) => {
  const router = useRouter();
  const uploadCsvMutation = useUploadCsvSchedule();
  const [file, setFile] = useState<CsvScheduleRow[] | null>(null);
  const [csvStatus, setCsvStatus] = useState("");

  const EXPECTED_HEADERS = ["due_date", "game_code", "usa_player_id", "ussr_player_id", "random", "best_of"];
  const REQUIRED_HEADERS = ["due_date", "game_code", "usa_player_id", "ussr_player_id"];

  const completeCSVSchema = (results: any) => {
    const actualHeaders: string[] = results.meta.fields || [];
    const missingRequired = REQUIRED_HEADERS.filter((h) => !actualHeaders.includes(h));
    if (missingRequired.length > 0) {
      setCsvStatus(`❌ Missing required column(s): ${missingRequired.join(", ")}. Expected headers: ${EXPECTED_HEADERS.join(", ")}`);
      return;
    }
    const unknownHeaders = actualHeaders.filter((h) => !EXPECTED_HEADERS.includes(h));
    if (unknownHeaders.length > 0) {
      setCsvStatus(`❌ Unexpected column(s): ${unknownHeaders.join(", ")}. Expected headers: ${EXPECTED_HEADERS.join(", ")}`);
      return;
    }

    let firstError: { rowNum: number; message: string } | null = null;
    for (let i = 0; i < results.data.length; i++) {
      const row = results.data[i];
      const rowNum = i + 2;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.due_date)) {
        firstError = { rowNum, message: `Invalid due_date "${row.due_date}" — expected format: YYYY-MM-DD (e.g. 2026-05-18)` };
        break;
      }
      if (!/^[A-Za-z0-9]{4}$/.test(row.game_code)) {
        firstError = { rowNum, message: `Invalid game_code "${row.game_code}" — expected exactly 4 alphanumeric characters (e.g. F117)` };
        break;
      }
      if (!/^\d+$/.test(row.usa_player_id)) {
        firstError = { rowNum, message: `Invalid usa_player_id "${row.usa_player_id}" — expected a numeric value (e.g. 3051)` };
        break;
      }
      if (!/^\d+$/.test(row.ussr_player_id)) {
        firstError = { rowNum, message: `Invalid ussr_player_id "${row.ussr_player_id}" — expected a numeric value (e.g. 2535)` };
        break;
      }
      if (row.random !== undefined && row.random !== "" && !["0", "1"].includes(String(row.random))) {
        firstError = { rowNum, message: `Invalid random "${row.random}" — allowed values: 0 or 1` };
        break;
      }
      if (row.best_of !== undefined && row.best_of !== "" && !["1", "3", "5", "7"].includes(String(row.best_of))) {
        firstError = { rowNum, message: `Invalid best_of "${row.best_of}" — allowed values: 1, 3, 5, or 7` };
        break;
      }
    }

    if (firstError) {
      setCsvStatus(`❌ Row ${firstError.rowNum}: ${firstError.message}`);
    } else {
      setCsvStatus("✅ CSV is valid!");
      setFile(results.data);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      Papa.parse(e.target.files[0], {
        header: true,
        complete: completeCSVSchema,
      });
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setCsvStatus("Uploading...");
    try {
      const result = await uploadCsvMutation.mutateAsync({ file, tournament: tournamentId });
      if (result.success) {
        setCsvStatus(`✅ ${result.message}`);
        if (result.errors.length > 0) {
          setCsvStatus((prev) => `${prev}\n⚠️ Warnings:\n${result.errors.join("\n")}`);
        }
        setTimeout(() => router.reload(), 2000);
      } else {
        setCsvStatus("❌ Upload Failed.");
      }
    } catch (err: any) {
      setCsvStatus(`❌ Upload Failed: ${err?.response?.data?.message || err.message || "Unknown Error"}`);
    }
  };

  return (
    <div style={{ marginTop: "16px", marginBottom: "16px" }}>
      <h3 style={{ marginTop: 0 }}>Upload CSV Schedule</h3>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <input type="file" accept=".csv" onChange={handleFileChange} style={fileInputStyle} />
        <button
          onClick={handleUpload}
          disabled={!file || uploadCsvMutation.isPending}
          style={{ ...btnStyle, opacity: !file || uploadCsvMutation.isPending ? 0.5 : 1, cursor: !file || uploadCsvMutation.isPending ? "not-allowed" : "pointer" }}
        >
          {uploadCsvMutation.isPending ? <Spinner size="2" /> : "Upload CSV"}
        </button>
        {csvStatus && <span style={{ fontSize: "13px", whiteSpace: "pre-line" }}>{csvStatus}</span>}
      </div>
    </div>
  );
};

export default CsvUpload;
