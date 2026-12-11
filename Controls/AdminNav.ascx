<%@ Control Language="C#" ClassName="AdminNav" %>
<%-- Admin menu --%>
<script runat="server">
    public string Active { get; set; }
    public string Title { get; set; }
    string Cls(string key) { return key == Active ? "active" : ""; }
</script>
<section class="hero hero-sm">
  <div class="container-xl">
    <div class="d-flex flex-wrap align-items-center gap-3 mb-3">
      <h1 class="mb-0 me-auto"><%= HttpUtility.HtmlEncode(Title) %></h1>
      <span class="stack-pill">admin: <%= HttpUtility.HtmlEncode(Page.User.Identity.Name) %></span>
    </div>
    <nav class="admin-nav">
      <a class="<%= Cls("home") %>" href="<%= ResolveUrl("~/Admin/Default.aspx") %>">Dashboard</a>
      <a class="<%= Cls("faults") %>" href="<%= ResolveUrl("~/Admin/Faults.aspx") %>">Faults</a>
      <a class="<%= Cls("steps") %>" href="<%= ResolveUrl("~/Admin/Steps.aspx") %>">Diagnostic steps</a>
      <a class="<%= Cls("fixes") %>" href="<%= ResolveUrl("~/Admin/Fixes.aspx") %>">Fixes</a>
      <a class="<%= Cls("images") %>" href="<%= ResolveUrl("~/Admin/Images.aspx") %>">Images</a>
      <a class="<%= Cls("components") %>" href="<%= ResolveUrl("~/Admin/Components.aspx") %>">Components</a>
    </nav>
  </div>
</section>
