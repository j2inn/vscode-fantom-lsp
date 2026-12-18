**
** DiagnosticAnalyzeRequest - Structured input for DiagnosticService analysis.
**
class DiagnosticAnalyzeRequest
{
  Str uri
  Str source
  ProjectIndex index
  Bool pedanticMode
  Bool enableUnusedImport
  Bool enableConstStaticInitCheck

  new make(Str uri, Str source, ProjectIndex index, Bool pedanticMode := false, Bool enableUnusedImport := true, Bool enableConstStaticInitCheck := true)
  {
    this.uri = uri
    this.source = source
    this.index = index
    this.pedanticMode = pedanticMode
    this.enableUnusedImport = enableUnusedImport
    this.enableConstStaticInitCheck = enableConstStaticInitCheck
  }
}

**
** DiagnosticAnalyzeRequestBuilder - Builder pattern for DiagnosticAnalyzeRequest.
**
class DiagnosticAnalyzeRequestBuilder
{
  private Str? _uri
  private Str? _source
  private ProjectIndex? _index
  private Bool _pedanticMode := false
  private Bool _enableUnusedImport := true
  private Bool _enableConstStaticInitCheck := true

  This withUri(Str uri)
  {
    this._uri = uri
    return this
  }

  This withSource(Str source)
  {
    this._source = source
    return this
  }

  This withIndex(ProjectIndex index)
  {
    this._index = index
    return this
  }

  This withPedanticMode(Bool pedanticMode := true)
  {
    this._pedanticMode = pedanticMode
    return this
  }

  This withEnableUnusedImport(Bool enableUnusedImport := true)
  {
    this._enableUnusedImport = enableUnusedImport
    return this
  }

  This withEnableConstStaticInitCheck(Bool enable := true)
  {
    this._enableConstStaticInitCheck = enable
    return this
  }

  DiagnosticAnalyzeRequest build()
  {
    uri := _uri
    if (uri == null) throw ArgErr("DiagnosticAnalyzeRequestBuilder: uri is required")

    source := _source
    if (source == null) throw ArgErr("DiagnosticAnalyzeRequestBuilder: source is required")

    index := _index
    if (index == null) throw ArgErr("DiagnosticAnalyzeRequestBuilder: index is required")

    return DiagnosticAnalyzeRequest(uri, source, index, _pedanticMode, _enableUnusedImport, _enableConstStaticInitCheck)
  }
}
