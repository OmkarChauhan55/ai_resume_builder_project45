import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getResumeData } from "@/Services/resumeAPI";
import ResumePreview from "../../edit-resume/components/PreviewPage";
import { useDispatch } from "react-redux";
import { addResumeData } from "@/features/resume/resumeFeatures";
import { RWebShare } from "react-web-share";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

function ViewResume() {
  const [resumeInfo, setResumeInfo] = useState({});
  const [isDownloading, setIsDownloading] = useState(false);
  const { resume_id } = useParams();
  const dispatch = useDispatch();

  useEffect(() => {
    fetchResumeInfo();
  }, []);

  const fetchResumeInfo = async () => {
    const response = await getResumeData(resume_id);
    dispatch(addResumeData(response.data));
  };

  const HandleDownload = async () => {
    console.log("Download button clicked");
    setIsDownloading(true);
    toast("Preparing your resume...");

    try {
      const resumeElement = document.querySelector(".print-area");
      
      if (!resumeElement) {
        throw new Error("Resume element not found");
      }

      console.log("Generating canvas...");
      
      // Get actual height of content
      const canvas = await html2canvas(resumeElement, {
        scale: 2,
        useCORS: true,
        logging: true,
        backgroundColor: "#ffffff",
        allowTaint: true,
        height: resumeElement.scrollHeight, // Use full scrollable height
        windowHeight: resumeElement.scrollHeight,
      });

      console.log("Canvas generated successfully");

      const imgData = canvas.toDataURL("image/png");
      
      console.log("Creating PDF...");
      
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Calculate aspect ratios to fit content in single page
      const imgAspectRatio = canvas.width / canvas.height;
      const pdfAspectRatio = pdfWidth / pdfHeight;

      let finalWidth = pdfWidth;
      let finalHeight = pdfHeight;

      if (imgAspectRatio > pdfAspectRatio) {
        // Image is wider, fit to width
        finalHeight = pdfWidth / imgAspectRatio;
      } else {
        // Image is taller, fit to height
        finalWidth = pdfHeight * imgAspectRatio;
      }

      // Center the image on page
      const xOffset = (pdfWidth - finalWidth) / 2;
      const yOffset = (pdfHeight - finalHeight) / 2;

      pdf.addImage(imgData, "PNG", xOffset, yOffset, finalWidth, finalHeight);

      console.log("Saving PDF...");

      pdf.save(`Resume_${resume_id}.pdf`);
      
      toast.success("Resume downloaded successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error(`Failed to download resume: ${error.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col justify-center items-center">
        <div id="noPrint">
          <div className="my-10 mx-10 md:mx-20 lg:mx-36">
            <h2 className="text-center text-2xl font-medium">
              Congrats! Your Ultimate AI generates Resume is ready!
            </h2>
            <p className="text-center text-gray-400">
              Now you are ready to download your resume and you can share unique
              resume url with your friends and family
            </p>
            <div className="flex justify-between px-44 my-10">
              <Button 
                onClick={HandleDownload} 
                disabled={isDownloading}
              >
                {isDownloading ? "Downloading..." : "Download PDF"}
              </Button>
              <RWebShare
                data={{
                  text: "Hello This is My resume",
                  url:
                    import.meta.env.VITE_BASE_URL +
                    "/dashboard/view-resume/" +
                    resume_id,
                  title: "Flamingos",
                }}
                onClick={() => toast("Resume Shared Successfully")}
              >
                <Button>Share</Button>
              </RWebShare>
            </div>
          </div>
        </div>
        <div
          className="bg-white rounded-lg p-8 print-area"
          style={{ width: "210mm", height: "297mm" }}
        >
          <div className="print">
            <ResumePreview />
          </div>
        </div>
      </div>
    </>
  );
}

export default ViewResume;