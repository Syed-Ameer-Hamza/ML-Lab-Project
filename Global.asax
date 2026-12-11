<%@ Application Language="C#" %>
<script runat="server">
    // Blocked input goes home
    void Application_Error(object sender, EventArgs e)
    {
        if (Server.GetLastError() is HttpRequestValidationException)
        {
            Server.ClearError();
            Response.Redirect("~/Default.aspx?blocked=1");
        }
    }
</script>
