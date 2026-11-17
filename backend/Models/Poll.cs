namespace backend.Models
{
    public class Poll
    {
        public int Id { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public bool IsEnding { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Desc { get; set; } = string.Empty;
        public string Opt1 { get; set; } = string.Empty;
        public int Votes1 { get; set; }
        public string Opt2 { get; set; } = string.Empty;
        public int Votes2 { get; set; }
    }
}
