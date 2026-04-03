export async function downloadFileFromUrl(
  fileUrl: string,
  fileName: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if we're in a browser environment
    if (typeof window === "undefined") {
      return {
        success: false,
        error: "Download can only be performed in browser environment",
      };
    }

    // Create a temporary anchor element to trigger download
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName;
    link.target = "_blank";

    // Add to DOM, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Download failed",
    };
  }
}

export async function downloadFileWithFetch(
  fileUrl: string,
  fileName: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if we're in a browser environment
    if (typeof window === "undefined") {
      return {
        success: false,
        error: "Download can only be performed in browser environment",
      };
    }

    // Fetch the file
    const response = await fetch(fileUrl);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the blob
    const blob = await response.blob();

    // Create object URL and download
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;

    // Add to DOM, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up object URL
    URL.revokeObjectURL(objectUrl);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Download failed",
    };
  }
}
